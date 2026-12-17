'use strict';
(() => {
  const invoke=null;
  if(!invoke)return;
  const {accountNames,categoryNames,pairing,genCode,project,Journal}=ExpenseJournal;
  const shell=document.createElement('dialog');
  shell.id='expense-budget';
  shell.setAttribute('aria-label','Общий бюджет');
  shell.style.cssText='background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(720px,96vw);max-height:92dvh;padding:18px;margin:auto';
  document.body.append(shell);
  let journal,code='',report='',queue=Promise.resolve(),polling=false,revisionCount=-1;
  function serialized(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
  function cmd(action,id='',data='',cursor=0){return invoke('beta_journal',{action,group:journal?.pair.group||'',id,data,cursor});}
  function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function button(text,fn,primary=false){
    const b=document.createElement('button');b.type='button';b.className='button '+(primary?'primary':'ghost');b.textContent=text;
    b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){message(String(e));}finally{b.disabled=false;}};
    return b;
  }
  function message(s){const p=shell.querySelector('[role=status]');if(p)p.textContent=s;}
  function layout(title){
    shell.innerHTML='<div class="modal-head"><h2></h2><button class="close-button" aria-label="Закрыть">×</button></div><div id="eb-content"></div><p class="muted small" role="status" aria-live="polite"></p>';
    shell.querySelector('h2').textContent=title;
    shell.querySelector('.close-button').onclick=()=>shell.close();
    return shell.querySelector('#eb-content');
  }
  function openBudget(){
    if(!shell.open)shell.showModal();
    demoStorage.setItem('ft-beta-open','1');
    if(journal)dashboard();else setup();
  }
  shell.addEventListener('close',()=>demoStorage.removeItem('ft-beta-open'));
  shell.addEventListener('keydown',e=>e.stopPropagation());
  function setup(){
    const main=layout('Общий бюджет · подключение');
    main.innerHTML='<p>На первом устройстве создай бюджет. На втором введи код первого. Для обмена выбери свою папку Syncthing.</p><label class="field">Код бюджета<input class="text-input" autocomplete="off" spellcheck="false"></label><div class="actions"></div>';
    const input=main.querySelector('input'),actions=main.querySelector('.actions');
    actions.append(button('Выбрать папку',async()=>{if(await invoke('sync_choose_folder'))message('Папка выбрана');}),
      button('Создать новый бюджет',async()=>connect(genCode(),true)),
      button('Подключиться по коду',async()=>connect(input.value.trim(),false),true));
  }
  async function connect(value,fresh){
    await pairing(value);
    const saved=await cmd('pair','',value);
    if(saved!==value)throw Error('На устройстве уже подключён другой бюджет');
    await init(saved);
    if(fresh)details();else dashboard();
    tick();
  }
  async function init(value){
    code=value;
    const pair=await pairing(value);
    journal=new Journal(pair,cmd,false?'Android':'Windows');
    await serialized(()=>journal.load());
  }
  function details(){
    const main=layout('Подключение второго устройства');
    main.innerHTML='<p>Введи этот код на втором устройстве. Код открывает доступ к общему бюджету.</p><input class="text-input" readonly aria-label="Код бюджета"><div class="actions"></div>';
    const input=main.querySelector('input');input.value=code;input.onclick=()=>input.select();
    main.querySelector('.actions').append(button('Скопировать код',async()=>{
      input.select();if(navigator.clipboard)await navigator.clipboard.writeText(code);else if(!document.execCommand('copy'))throw Error('Выдели и скопируй код вручную');message('Код скопирован');
    }),button('Выбрать папку',async()=>{if(await invoke('sync_choose_folder')){message('Папка выбрана');tick();}}),button('К расходам',dashboard,true));
  }
  function fmt(cents){return (cents/100).toLocaleString('ru-RU',{minimumFractionDigits:2})+' ₽';}
  function dashboard(){
    const main=layout('Общий бюджет');
    main.innerHTML='<div class="actions"></div><h3 id="eb-total"></h3><div id="eb-list"></div>';
    main.querySelector('.actions').append(button('＋ Добавить расход',()=>editor(null,[],null),true),button('Код и папка',details));
    paint();message(report);
  }
  function paint(){
    const list=shell.querySelector('#eb-list');if(!list||!journal)return;
    const {heads,unresolved}=project(journal.events);
    list.replaceChildren();let total=0n,conflicts=0;
    const rows=[];
    for(const [entity,h] of heads){
      const versions=[...h.values()].sort((a,b)=>a.id.localeCompare(b.id));
      if(versions.length>1){conflicts++;rows.push({entity,versions,date:'9999'});continue;}
      const value=versions[0].value;if(!value)continue;
      total+=BigInt(value.cents);rows.push({entity,versions,date:value.date});
    }
    rows.sort((a,b)=>b.date.localeCompare(a.date)||a.entity.localeCompare(b.entity));
    const sum=new Intl.NumberFormat('ru-RU').format(total/100n)+','+String(total%100n).padStart(2,'0')+' ₽';
    shell.querySelector('#eb-total').textContent=(conflicts?'Расходы без спорных операций · ':'Расходы · ')+sum;
    for(const {entity,versions} of rows){
      if(versions.length>1){
        const box=document.createElement('section');box.className='panel';
        const h=document.createElement('h3');h.textContent='Конфликт расхода';box.append(h);
        for(const e of versions){
          const row=document.createElement('p');row.textContent=e.source+' · '+describe(e.value);box.append(row);
          box.append(button('Оставить этот вариант',async()=>{
            if(!confirm('Применить этот вариант ко всем показанным версиям?'))return;
            await save(entity,versions.map(v=>v.id),e.value);
          }));
        }
        list.append(box);
      }else{
        const e=versions[0];const b=button(describe(e.value),()=>editor(entity,[e.id],e.value));
        b.className='tx-row';b.style.whiteSpace='normal';list.append(b);
      }
    }
    if(!rows.length)list.textContent='Расходов пока нет';
    if(unresolved){const p=document.createElement('p');p.textContent='Ожидают предыдущих ревизий: '+unresolved;list.append(p);}
    revisionCount=journal.events.size;
  }
  function describe(x){return x?x.title+' · '+fmt(x.cents)+' · '+x.date+' · '+accountNames[x.account]+' · '+categoryNames[x.category]:'Удалено';}
  function options(map){return Object.entries(map).map(([v,label])=>'<option value="'+v+'">'+escape(label)+'</option>').join('');}
  function editor(entity,parents,value){
    const main=layout(entity?'Изменить расход':'Добавить расход');
    main.innerHTML='<form><label class="field">Сумма, ₽<input name="amount" class="text-input" inputmode="decimal" required></label><label class="field">Описание<input name="title" class="text-input" maxlength="160" required></label><label class="field">Дата<input name="day" class="text-input" type="date" required></label><div class="form-grid"><label class="field">Счёт<select name="account" class="select-input">'+options(accountNames)+'</select></label><label class="field">Категория<select name="category" class="select-input">'+options(categoryNames)+'</select></label></div><div class="actions"><button class="button primary" type="submit">Сохранить</button></div></form>';
    const form=main.querySelector('form'),f=form.elements;
    const now=new Date(),local=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    f.day.value=value?.date||local;f.title.value=value?.title||'';f.amount.value=value?(value.cents/100).toFixed(2):'';
    f.category.value=value?.category||'food';f.account.value=value?.account||'cash';
    const actions=form.querySelector('.actions');
    if(entity)actions.append(button('Удалить',async()=>{if(confirm('Удалить расход?'))await save(entity,parents,null);}));
    actions.append(button('Отмена',dashboard));
    form.onsubmit=async e=>{
      e.preventDefault();e.stopPropagation();
      if(form.inert)return;
      const n=f.amount.value.trim().replace(',','.');
      if(!/^\d+(\.\d{1,2})?$/.test(n)){message('Введи сумму в рублях, до двух знаков после запятой');return;}
      const [whole,frac='']=n.split('.');
      const x={cents:Number(whole+frac.padEnd(2,'0')),title:f.title.value.trim(),date:f.day.value,category:f.category.value,account:f.account.value};
      form.inert=true;
      try{await save(entity,parents,x);}catch(err){message(String(err));}finally{form.inert=false;}
    };
  }
  async function save(entity,parents,value){
    await serialized(()=>journal.change(entity,parents,value));report='Сохранено в SQLite · ожидает обмена';dashboard();tick();
  }
  async function tick(){
    if(!journal||polling)return;
    polling=true;
    try{
      const r=await serialized(()=>journal.sync());
      report=r.errors.length?'Проблема обмена · '+r.errors[0]:r.pending?'В очереди на отправку: '+r.pending:'Папка проверена · '+new Date().toLocaleTimeString('ru-RU');
    }catch(e){report='Расходы сохраняются локально · '+String(e);}
    finally{polling=false;if(shell.querySelector('#eb-list')){if(revisionCount!==journal.events.size)paint();message(report);}}
  }
  const entry=document.getElementById('beta-budget-entry');
  entry.hidden=false;entry.onclick=openBudget;
  (async()=>{
    try{
      const saved=await cmd('key');
      if(saved)await init(saved);
      if(demoStorage.getItem('ft-beta-open'))openBudget();
      tick();
    }catch(e){openBudget();message(String(e));}
  })();
  setInterval(tick,5000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick();});
})();
