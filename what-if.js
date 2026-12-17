/* J-019: pure, portable monthly scenario arithmetic. No finance state or I/O. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.JasonWhatIf=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX=1000000000;
  function cents(value){
    if(value===null||value===undefined||value==='')return null;
    if(typeof value!=='number'&&typeof value!=='string')throw Error('Укажите сумму числом');
    const text=String(value).trim().replace(/\s/g,'').replace(',','.');
    if(!/^\d+(\.\d{0,2})?$/.test(text))throw Error('Нужна неотрицательная сумма, не более двух знаков после запятой');
    const n=Number(text);
    if(!Number.isFinite(n)||n>MAX)throw Error('Сумма должна быть не больше 1 000 000 000 ₽');
    return Math.round(n*100);
  }
  function required(value){const n=cents(value);if(n===null)throw Error('Заполните суммы расходов');return n;}
  function calculate(s){
    const income=cents(s.income),mandatory=cents(s.mandatory),goal=cents(s.goal);
    const ids=new Set();let variable=s.mode==='detail'?required(s.unallocated??0):0,covered=0;
    for(const c of s.mode==='quick'?[]:s.categories){
      if(ids.has(c.id))throw Error('Категория повторяется');ids.add(c.id);
      const limit=required(c.limit),overlap=required(c.covered);
      if(overlap>limit)throw Error('«Уже в обязательных» превышает лимит категории: '+(c.name||c.id));
      covered+=overlap;variable+=limit-overlap;
    }
    if(mandatory!==null&&covered>mandatory)throw Error('Суммы «уже в обязательных» превышают обязательные платежи: '+s.categories.filter(c=>Number(c.covered)>0).map(c=>c.name||c.id).join(', '));
    if(s.mode==='quick')variable=required(s.quickTotal);
    if(mandatory===null&&covered>0)throw Error('Сначала укажите обязательные платежи для пересечений');
    const ready=income!==null&&mandatory!==null;
    const flow=ready?income-mandatory-variable:null;
    const months=Array.from({length:12},(_,i)=>({month:i+1,flow:flow===null?null:flow/100,cumulative:flow===null?null:flow*(i+1)/100}));
    return {ready,income:income===null?null:income/100,mandatory:mandatory===null?null:mandatory/100,
      variable:variable/100,covered:covered/100,flow:flow===null?null:flow/100,
      requiredIncome:mandatory===null||goal===null?null:(mandatory+variable+goal)/100,
      goalReached:ready&&goal!==null?flow>=goal:null,months};
  }
  function create(categories){return {income:null,mandatory:null,goal:0,categories:categories.map(c=>({id:String(c.id),name:String(c.name),limit:0,covered:0}))};}
  function copyBudget(s,categories){
    return {...s,categories:s.categories.map(c=>({...c,limit:categories.find(x=>x.id===c.id)?.limit??0}))};
  }
  // Input is already produced by the app's existing forecastRows and allocations.
  // Never generate debt schedules or recurring occurrences here.
  function summarizePlans(rows,period,obligations){
    const seen=new Set(),items=[],coverage=Object.create(null);
    let total=0,ambiguous=false;
    for(const row of rows){
      if(row.type!=='expense'||row.status!=='planned'||!row.date?.startsWith(period+'-'))continue;
      if(row.obligationId){
        const o=obligations.find(o=>o.id===row.obligationId);
        if(!o||!['active','funded','payment_pending'].includes(o.stage))continue;
      }
      const fingerprint=JSON.stringify([row.amount,row.date,row.allocations,row.obligationId]);
      if(seen.has(row.id)){if(items.find(x=>x.id===row.id)?.fingerprint!==fingerprint)ambiguous=true;continue;}
      if(!row.id){ambiguous=true;continue;}seen.add(row.id);
      const amount=required(row.amount);total+=amount;
      const parts=row.allocations||[];
      if(parts.reduce((n,p)=>n+required(p.amount),0)!==amount)ambiguous=true;
      for(const p of parts){if(!p.category){ambiguous=true;continue;}coverage[p.category]=(coverage[p.category]||0)+required(p.amount);}
      items.push({id:row.id,title:row.title,date:row.date,amount:amount/100,fingerprint});
    }
    const incomplete=obligations.some(o=>['active','funded','payment_pending'].includes(o.stage));
    return {items:items.map(({fingerprint,...item})=>item),total:total/100,
      coverage:Object.fromEntries(Object.entries(coverage).map(([id,n])=>[id,n/100])),
      canUse:!ambiguous&&!incomplete,reason:incomplete?'Для активных обязательств нет гарантированно полного месячного графика. Укажите общую сумму вручную.':ambiguous?'Не удалось однозначно распределить планы. Укажите сумму и пересечения вручную.':''};
  }
  function usePlans(s,reference){
    if(!reference.canUse)throw Error(reference.reason);
    if(!reference.items?.length||!(reference.total>0))throw Error('Нет неоплаченных планов для подстановки. Это не означает отсутствия обязательств; текущая сумма сохранена.');
    if(Object.keys(reference.coverage).some(id=>!s.categories.some(c=>c.id===id)))throw Error('В планах есть неизвестная категория. Используйте ручной режим.');
    return {...s,mandatory:reference.total,categories:s.categories.map(c=>({...c,covered:reference.coverage[c.id]||0}))};
  }

  // Session commands operate only on detached hypothetical values. No I/O.
  const names={base:'Исходный',job:'Новая работа',save:'Экономия',both:'Всё вместе'};
  const clone=x=>JSON.parse(JSON.stringify(x));
  function checked(s){calculate(s);return s;}
  function createSession(categories){
    const seed={...create(categories),mode:'quick',quickTotal:0,unallocated:0,goal:null,detailSnapshot:null};
    return {activeId:'base',screen:'overview',scenarios:{base:seed,job:null,save:null,both:null},seeds:{base:clone(seed)},dirty:false};
  }
  function select(session,id){
    if(!Object.hasOwn(names,id))throw Error('Неизвестный сценарий');
    const next=clone(session);next.activeId=id;
    if(!next.scenarios[id]){next.scenarios[id]=clone(next.scenarios.base);next.seeds[id]=clone(next.scenarios[id]);}
    return next;
  }
  function commit(session,scenario){
    const next=clone(session);next.scenarios[next.activeId]=checked(clone(scenario));next.dirty=true;return next;
  }
  function reset(session,all=false){
    if(all)return createSession(session.seeds.base.categories);
    const next=clone(session);next.scenarios[next.activeId]=clone(next.seeds[next.activeId]);return next;
  }
  function detail(s,restore=false){
    const next=clone(s);if(next.mode!=='quick')return next;
    if(restore){if(!next.detailSnapshot)throw Error('Нет сохранённой детализации');Object.assign(next,clone(next.detailSnapshot));}
    else{next.categories=next.categories.map(c=>({...c,limit:0,covered:0}));next.unallocated=next.quickTotal;}
    next.mode='detail';return checked(next);
  }
  function setTotal(s,value){
    const next=clone(s);required(value);
    if(next.mode!=='quick')next.detailSnapshot={categories:clone(next.categories),unallocated:next.unallocated??0};
    next.mode='quick';next.quickTotal=value;return checked(next);
  }
  function editCategory(s,id,field,value){
    const next=clone(s);if(next.mode==='quick')throw Error('Сначала выберите детализацию');
    const c=next.categories.find(c=>c.id===id);if(!c||!['limit','covered'].includes(field))throw Error('Категория не найдена');
    const before=required(c.limit)-required(c.covered);c[field]=required(value)/100;
    if(field==='limit'){
      const delta=required(c.limit)-required(c.covered)-before;
      next.unallocated=(required(next.unallocated??0)-Math.min(required(next.unallocated??0),Math.max(0,delta)))/100;
    }
    return checked(next);
  }
  function combine(session){
    const job=session.scenarios.job,economy=session.scenarios.save;
    if(!job||!economy||!calculate(job).ready||!calculate(economy).ready)throw Error('Сначала заполните «Новая работа» и «Экономия»');
    const next=select(session,'both'),goal=next.scenarios.both.goal;
    next.scenarios.both=checked({...clone(economy),income:job.income,goal});next.dirty=true;return next;
  }
  function series(session){return Object.keys(names).map(id=>({id,name:names[id],result:session.scenarios[id]?calculate(session.scenarios[id]):null}));}
  return {MAX,cents,calculate,create,copyBudget,summarizePlans,usePlans,names,clone,createSession,select,commit,reset,detail,setTotal,editCategory,combine,series};
});

