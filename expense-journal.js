'use strict';
const ExpenseJournal = (() => {
  const idPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const accountNames = {cash:'Наличные',card:'Карта'};
  const categoryNames = {food:'Продукты',travel:'Транспорт',home:'Дом',other:'Прочее'};
  const utf8 = new TextEncoder();
  function encode(bytes) {
    return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function decode(s) {
    if(typeof s!=='string'||!s||!/^[A-Za-z0-9_-]+$/.test(s)) throw Error('Неверная кодировка');
    const raw=Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    if(encode(raw)!==s)throw Error('Неверная кодировка');
    return raw;
  }
  function genCode(){return encode(crypto.getRandomValues(new Uint8Array(32)));}
  async function pairing(code){
    const raw=decode(code);
    if(raw.length!==32)throw Error('Нужен полный код бюджета с первого устройства');
    const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
    const group=[...hash.slice(0,16)].map(b=>b.toString(16).padStart(2,'0')).join('');
    const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
    return {group,key};
  }
  function validate(e) {
    if(!e||e.v!==1||!idPattern.test(e.id)||!idPattern.test(e.entity)||!Array.isArray(e.parents)||
      e.parents.some(p=>!idPattern.test(p)||p===e.id)||new Set(e.parents).size!==e.parents.length||
      (e.parents.length===0)!==(e.entity===e.id)||(!e.parents.length&&e.value===null)||
      !['Windows','Android'].includes(e.source))throw Error('Неверная ревизия расхода');
    if(e.value!==null){
      const x=e.value;
      if(!x||!Number.isSafeInteger(x.cents)||x.cents<=0||typeof x.title!=='string'||!x.title.trim()||x.title.length>160||
         !Object.hasOwn(accountNames,x.account)||!Object.hasOwn(categoryNames,x.category)||
         typeof x.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Date.parse(x.date))||
         new Date(x.date).toISOString().slice(0,10)!==x.date)throw Error('Некорректные поля расхода');
    }
    return e;
  }
  function params(group,id,iv){return {name:'AES-GCM',iv,additionalData:utf8.encode('FinanceTracker/expense-beta-v1/'+group+'/'+id),tagLength:128};}
  async function seal(pair,e){
    validate(e);
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt(params(pair.group,e.id,iv),pair.key,utf8.encode(JSON.stringify(e)));
    return JSON.stringify({v:1,iv:encode(iv),cipher:encode(cipher)});
  }
  async function open(pair,id,body){
    if(!idPattern.test(id)||typeof body!=='string'||body.length>16384)throw Error('Неверный файл');
    const env=JSON.parse(body);
    const iv=decode(env.iv);
    if(env.v!==1||iv.length!==12)throw Error('Неверный формат файла');
    const bytes=await crypto.subtle.decrypt(params(pair.group,id,iv),pair.key,decode(env.cipher));
    const e=validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
    if(e.id!==id)throw Error('ID расходится с именем файла');
    return e;
  }
  // Only revisions reachable from their entity's create event participate.
  // Concurrent leaves remain visible until a user creates a revision joining them.
  function project(events){
    const children=new Map(), waiting=new Map(),ready=[],heads=new Map();
    for(const e of events.values()){
      waiting.set(e.id,e.parents.length);
      if(!e.parents.length)ready.push(e);
      for(const p of e.parents){
        if(!children.has(p))children.set(p,[]);
        children.get(p).push(e);
      }
    }
    for(let n=0;n<ready.length;n++){
      const e=ready[n];
      if(!heads.has(e.entity))heads.set(e.entity,new Map());
      const h=heads.get(e.entity);
      for(const p of e.parents)h.delete(p);
      h.set(e.id,e);
      for(const child of children.get(e.id)||[]){
        if(child.entity!==e.entity)continue;
        const left=waiting.get(child.id)-1;waiting.set(child.id,left);
        if(left===0)ready.push(child);
      }
    }
    return {heads,unresolved:events.size-ready.length};
  }
  class Journal {
    constructor(pair,call,source){
      this.pair=pair;this.call=call;this.source=source;
      this.events=new Map();this.cursor=0;
    }
    async load(){
      while(true){
        const rows=await this.call('rows','','',this.cursor);
        for(const [row,id,body] of rows){
          this.events.set(id,await open(this.pair,id,body));
          this.cursor=row;
        }
        if(rows.length<64)return;
      }
    }
    async change(entity,parents,value){
      const id=crypto.randomUUID();
      const event={v:1,id,entity:entity||id,parents:[...parents].sort(),source:this.source,value};
      const body=await seal(this.pair,event);
      if(body.length>16384)throw Error('Слишком много вариантов для одной ревизии');
      await this.call('local',id,body);
      this.events.set(id,event);
      return event;
    }
    async sync(){
      await this.load();
      const errors=[];
      let after=0;
      while(true){
        const pending=await this.call('pending','','',after);
        for(const [row,id] of pending){
          try{await this.call('send',id);}catch(e){errors.push(String(e));}
          after=row;
        }
        if(pending.length<16)break;
      }
      const files=await this.call('list');
      if(files.problems)errors.push('Неизвестных или конфликтных файлов: '+files.problems);
      for(const id of files.ids){
        if(this.events.has(id))continue;
        try{
          const body=await this.call('read',id);
          const event=await open(this.pair,id,body);
          await this.call('remote',id,body);
          this.events.set(id,event);
        }catch(e){errors.push('Файл '+id.slice(0,8)+': '+String(e));}
      }
      return {errors,pending:(await this.call('pending')).length};
    }
  }
  return {accountNames,categoryNames,genCode,pairing,validate,seal,open,project,Journal};
})();
if(typeof module!=='undefined' && module.exports)module.exports=ExpenseJournal;

