'use strict';
const MainJournal = (() => {
  const MAX=5*1024*1024,UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const arrays=new Set(['accounts','tx','obligations','recurringRules','refinancings','customCategories','presets']);
  const dicts=new Set(['limits','budgetMonths']);
  const utf8=new TextEncoder();
  function json(x){
    if(Array.isArray(x))return '['+x.map(json).join(',')+']';
    if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+json(x[k])).join(',')+'}';
    return JSON.stringify(x);
  }
  function validate(s){
    if(!s||s.schemaVersion!==4||!Array.isArray(s.accounts)||!Array.isArray(s.tx)||!Array.isArray(s.obligations)||
      utf8.encode(JSON.stringify(s)).length>MAX)throw Error('Неверная структура или размер основной базы');
    for(const field of arrays){
      if(s[field]===undefined)continue;
      if(!Array.isArray(s[field]))throw Error('Неверный список '+field);
      const seen=new Set();
      for(const row of s[field]){
        if(!row||typeof row.id!=='string'||!row.id||seen.has(row.id))throw Error('Повтор или неверный ID в '+field);
        seen.add(row.id);
      }
    }
    // Extended schedules are deliberately disabled for legacy clients, which
    // do not understand frequency=months. Validate also on import and sync.
    for(const current of s.recurringRules||[]){
      const schedules=[...(current.previousSchedules||[]),current];
      if(schedules.some(r=>r.frequency==='months')&&(current.enabled!==false||typeof current.intervalEnabled!=='boolean'))
        throw Error('Обнови Jason на обоих устройствах перед изменением этого расписания');
      for(const rule of schedules)if(rule.frequency==='months'&&(!Number.isSafeInteger(rule.monthInterval)||rule.monthInterval<1||
        typeof rule.intervalEnabled!=='boolean'||rule.enabled!==false))throw Error('Неверный интервал регулярного платежа. Обнови Jason на обоих устройствах');
    }
    // Existing financial snapshots may contain historical hidden accounts;
    // the ID must nevertheless remain present in the account collection.
    const ids=new Set(s.accounts.map(a=>a.id));
    for(const t of s.tx){
      if(!Number.isFinite(t.amount)||t.amount<0&&!['adjustment'].includes(t.type)||!ids.has(t.accountId)||
        t.type==='transfer'&&!ids.has(t.toAccountId))throw Error('Проверь сумму и счёт операции '+t.id);
    }
    return s;
  }
  function flatten(s){
    validate(s);const map=new Map();
    for(const [field,value] of Object.entries({...s,refinancings:s.refinancings||[]})){
      if(arrays.has(field)){
        map.set(JSON.stringify([field]),'[]');
        for(const row of value){
          // Debt payment and outstanding debt form one conflict unit. Otherwise
          // two offline payments could survive while only one debt reduction did.
          if(field==='tx'&&row.obligationId&&s.obligations.some(o=>o.id===row.obligationId))continue;
          const stored=field==='obligations'?{id:row.id,record:row,payments:s.tx.filter(t=>t.obligationId===row.id).sort((a,b)=>a.id.localeCompare(b.id))}:row;
          map.set(JSON.stringify([field,row.id]),json(stored));
        }
      }else if(dicts.has(field)&&value&&typeof value==='object'&&!Array.isArray(value)){
        map.set(JSON.stringify([field]),'{}');
        for(const [id,row] of Object.entries(value))map.set(JSON.stringify([field,id]),json(row));
      }else map.set(JSON.stringify([field]),json(value));
    }
    return map;
  }
  function inflate(map){
    const s=Object.create(null),entries=[];
    map=new Map(map);
    for(const [key,value] of map){
      if(JSON.parse(key)[0]==='linkedCredit'){
        map.delete(key);
        for(const [member,payload] of JSON.parse(value))map.set(member,payload);
      }
    }
    for(const [key,value] of map){
      const p=JSON.parse(key);
      if(!Array.isArray(p)||p.length<1||p.length>2||p.some(x=>typeof x!=='string'))throw Error('Неверное поле');
      if(p.length===1&&p[0]==='creditLedger'){const ledger=JSON.parse(value);s.tx=ledger.tx;s.obligations=ledger.obligations;s.refinancings=ledger.refinancings||[];continue;}
      if(p.length===1)Object.defineProperty(s,p[0],{value:JSON.parse(value),enumerable:true,writable:true,configurable:true});
      else entries.push([p,JSON.parse(value)]);
    }
    entries.sort((a,b)=>JSON.stringify(a[0]).localeCompare(JSON.stringify(b[0])));
    for(const [[field,id],v] of entries){
      if(arrays.has(field)){
        if(!Array.isArray(s[field])||v.id!==id)throw Error('Неверная коллекция');
        if(field==='obligations'){
          if(!v.record||v.record.id!==id||!Array.isArray(v.payments)||!Array.isArray(s.tx))throw Error('Неверная связанная оплата');
          s[field].push(v.record);s.tx.push(...v.payments);
        }else s[field].push(v);
      }else if(dicts.has(field)&&s[field]&&typeof s[field]==='object'){
        Object.defineProperty(s[field],id,{value:v,enumerable:true,writable:true,configurable:true});
      }else throw Error('Неизвестная коллекция');
    }
    return validate(s);
  }
  function diff(before,after){
    const out=[];
    for(const k of new Set([...before.keys(),...after.keys()])){
      if(before.get(k)!==after.get(k))out.push([k,after.has(k)?after.get(k):null]);
    }
    return out;
  }
  function b64(bytes){
    const b=new Uint8Array(bytes);let s='';
    for(let k=0;k<b.length;k+=8192)s+=String.fromCharCode(...b.subarray(k,k+8192));
    return btoa(s);
  }
  function un64(s){
    if(typeof s!=='string'||s.length>8*1024*1024)throw Error('Неверный конверт');
    return Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  }
  async function pair(code){
    const original=await ExpenseJournal.pairing(code);
    const h=await crypto.subtle.digest('SHA-256',utf8.encode('FinanceTracker/main-state-v1/'+original.group));
    return {key:original.key,group:[...new Uint8Array(h).slice(0,16)].map(b=>b.toString(16).padStart(2,'0')).join('')};
  }
  function crypt(pair,id,iv){return {name:'AES-GCM',iv,additionalData:utf8.encode('FinanceTracker/main-state-v1/'+pair.group+'/'+id)};}
  async function seal(pair,e){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    return JSON.stringify({v:2,iv:b64(iv),cipher:b64(await crypto.subtle.encrypt(crypt(pair,e.id,iv),pair.key,utf8.encode(JSON.stringify(e))))});
  }
  async function open(pair,id,body){
    if(!UUID.test(id)||body.length>8*1024*1024)throw Error('Некорректный файл');
    const x=JSON.parse(body),iv=un64(x.iv);if(x.v!==2||iv.length!==12)throw Error('Неверная версия конверта');
    const raw=await crypto.subtle.decrypt(crypt(pair,id,iv),pair.key,un64(x.cipher));
    if(raw.byteLength>7*1024*1024)throw Error('Слишком большой журнал изменений');
    const e=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
    if(e.v!==2||e.id!==id||!Array.isArray(e.parents)||e.parents.some(p=>!UUID.test(p)||p===id)||
       new Set(e.parents).size!==e.parents.length||!['Windows','Android'].includes(e.source))throw Error('Неверная ревизия');
    if(e.state!==undefined)validate(e.state);
    else if(!e.parents.length||!Array.isArray(e.patch)||e.patch.some(p=>!Array.isArray(p)||p.length!==2||typeof p[0]!=='string'||!(p[1]===null||typeof p[1]==='string')))
      throw Error('Неверные изменения');
    return e;
  }
  class Engine{
    constructor(pair,call,source){this.pair=pair;this.call=call;this.source=source;this.events=new Map();this.cursor=0;this.cache=new Map();}
    async load(){
      for(;;){
        const rows=await this.call('rows','','',this.cursor);if(!rows.length)return;
        for(const [row,id,body] of rows){
          if(!this.events.has(id))this.events.set(id,await open(this.pair,id,body));
          this.cursor=row;
        }
      }
    }
    ancestors(id){
      const found=new Set(),todo=[id];
      while(todo.length){const k=todo.pop();if(found.has(k))continue;found.add(k);const e=this.events.get(k);if(e)todo.push(...e.parents);}
      return found;
    }
    merge(ids,stack=new Set()){
      if(!ids.length)return {map:new Map(),conflicts:[]};
      const maps=ids.map(id=>this.snapshot(id,stack));
      if(maps.length===1)return {map:new Map(maps[0]),conflicts:[]};
      const ancestry=ids.map(id=>this.ancestors(id));
      const common=[...ancestry[0]].filter(id=>ancestry.every(s=>s.has(id)));
      const nearest=common.filter(id=>!common.some(other=>other!==id&&this.ancestors(other).has(id)));
      const base=nearest.length===1?this.snapshot(nearest[0],stack):new Map();
      const map=new Map(),conflicts=[];
      for(const key of new Set([...base.keys(),...maps.flatMap(m=>[...m.keys()])])){
        const candidates=[...new Set(maps.map(m=>m.get(key)))];
        const changed=candidates.filter(v=>v!==base.get(key));
        const choices=candidates.length===1?candidates:changed;
        if(choices.length>1){
          conflicts.push({key,options:ids.map((id,i)=>({id,source:this.events.get(id).source,value:maps[i].get(key)}))});
        }else{
          const value=choices[0];if(value!==undefined)map.set(key,value);
        }
      }
      // Group only connected records, including an operation before and after linking.
      const parents=new Map();
      function root(k){while(parents.has(k))k=parents.get(k);return k;}
      function link(a,b){const x=root(a),y=root(b);if(x!==y)parents.set(y,x);}
      const key=(field,id)=>JSON.stringify([field,id]);
      for(const snapshot of [base,...maps])for(const [k,value] of snapshot){
        const [field,id]=JSON.parse(k);if(!id)continue;
        if(field==='obligations'){
          const debt=JSON.parse(value);
          for(const payment of debt.payments)link(k,key('tx',payment.id));
          if(debt.record.refinanceId)link(k,key('refinancings',debt.record.refinanceId));
        }else if(field==='refinancings'){
          for(const item of JSON.parse(value).data.settlements||[])link(k,key('obligations',item.obligationId));
        }else if(field==='tx'){
          const row=JSON.parse(value);
          if(row.ruleId)link(k,key('recurringRules',row.ruleId));
          if(row.refinanceId)link(k,key('refinancings',row.refinanceId));
        }
      }
      const groups=new Map();
      for(const k of new Set([...parents.keys(),...parents.values()])){
        if(![base,...maps].some(m=>m.has(k)))continue;
        const r=root(k);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(k);
      }
      for(const members of groups.values()){
        if(members.length<2)continue;
        members.sort();
        const pack=m=>JSON.stringify(members.filter(k=>m.has(k)).map(k=>[k,m.get(k)]));
        const original=pack(base),versions=maps.map(pack);
        if(new Set(versions.filter(v=>v!==original)).size<2)continue;
        for(const k of members){map.delete(k);const i=conflicts.findIndex(c=>c.key===k);if(i>=0)conflicts.splice(i,1);}
        conflicts.push({key:key('linkedCredit',members[0]),options:ids.map((id,i)=>({id,source:this.events.get(id).source,value:versions[i]}))});
      }
      return {map,conflicts};
    }
    snapshot(id,stack=new Set()){
      if(this.cache.has(id))return this.cache.get(id);
      if(stack.has(id))throw Error('Цикл ревизий');
      const e=this.events.get(id);if(!e)throw Error('Ожидается предыдущая ревизия');
      const next=new Set(stack);next.add(id);
      let map;
      if(e.state!==undefined){
        // A resolution may replace a conflicted merge, but must still have all ancestors.
        for(const p of e.parents)this.snapshot(p,next);
        map=flatten(e.state);
      }else{
        const combined=this.merge(e.parents,next);
        if(combined.conflicts.length)throw Error('Правка без разрешения предыдущего конфликта');
        map=combined.map;
        for(const [key,value] of e.patch){if(value===null)map.delete(key);else map.set(key,value);}
        const aggregate=map.get(JSON.stringify(['creditLedger']));
        if(aggregate){
          const ledger=JSON.parse(aggregate);
          for(const k of [...map.keys()])if(['creditLedger','tx','obligations','refinancings'].includes(JSON.parse(k)[0]))map.delete(k);
          map=flatten(Object.assign(inflate(new Map([...map,['["tx"]','[]'],['["obligations"]','[]']])),ledger));
        }else map=flatten(inflate(map));
      }
      this.cache.set(id,map);return map;
    }
    view(){
      const referenced=new Set([...this.events.values()].flatMap(e=>e.parents));
      const ids=[...this.events.keys()].filter(id=>!referenced.has(id)).sort();
      const result=this.merge(ids);
      return {...result,ids,state:ids.length&&!result.conflicts.length?inflate(result.map):null};
    }
    async save(state,parents,before,resolution=false,guard){
      validate(state);
      const patch=before?diff(flatten(before),flatten(state)):null;
      if(patch&&!patch.length&&!resolution)return null;
      const e={v:2,id:crypto.randomUUID(),parents:[...parents].sort(),source:this.source};
      if(!parents.length||resolution)e.state=state;else e.patch=patch;
      const body=await seal(this.pair,e);
      if(body.length>8*1024*1024)throw Error('Слишком большой файл бюджета');
      if(this.persist)await this.persist(e,body,state,guard);else await this.call('local',e.id,body);
      this.events.set(e.id,e);return e;
    }
    async sync(){
      await this.load();let cursor=0;const errors=[];
      for(;;){
        const rows=await this.call('pending','','',cursor);
        for(const [r,id] of rows){try{await this.call('send',id);}catch(e){errors.push(String(e));}cursor=r;}
        if(!rows.length)break;
      }
      const files=await this.call('list');
      if(files.problems)errors.push('Конфликтные файлы в папке: '+files.problems);
      // Repair interrupted filesystem publication or externally missing transport
      // files using the exact authenticated bytes already retained in SQLite.
      const present=new Set(files.ids);
      for(const id of this.events.keys())if(!present.has(id)){
        try{await this.call('send',id);}catch(e){errors.push(String(e));}
      }
      for(const id of files.ids){
        if(this.events.has(id))continue;
        try{const body=await this.call('read',id),e=await open(this.pair,id,body);
          await this.call('remote',id,body);this.events.set(id,e);
        }catch(e){errors.push('Файл '+id.slice(0,8)+': '+String(e));}
      }
      return errors;
    }
  }
  return {Engine,pair,flatten,inflate,diff,validate,json};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=MainJournal;
