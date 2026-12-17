'use strict';
function installMainSyncUI(sync,invoke){
  const shell=document.createElement('dialog');shell.id='main-sync-dialog';
  shell.style.cssText='background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:16px;width:min(720px,96vw);max-height:92dvh;padding:18px;margin:auto';
  document.body.append(shell);
  const text=(tag,value)=>{const e=document.createElement(tag);e.textContent=value;return e;};
  const button=(label,fn)=>{const b=text('button',label);b.type='button';b.className='button tiny';b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){sync.report=String(e);status.textContent=sync.report;}finally{b.disabled=false;}};return b;};
  let status,code='',dialogRequested=false;
  shell.addEventListener('close',()=>{dialogRequested=false;});
  function openDialog(){dialogRequested=true;return show();}
  async function show(){
    if(!dialogRequested)return;
    shell.replaceChildren(text('h2','Синхронизация основной базы'));
    shell.append(button('Закрыть',()=>{dialogRequested=false;shell.close();}));
    status=text('p',sync.report);shell.append(status);
    if(!shell.open)shell.showModal();
    const folder=await invoke('sync_status');
    shell.append(text('p','Папка Syncthing: '+(folder.folder||'не выбрана')),
      button('Выбрать папку',async()=>{await invoke('sync_choose_folder');await show();}));
    code=await invoke('beta_journal',{action:'key',group:'',id:'',data:'',cursor:0})||'';
    if(!sync.engine){
      shell.append(text('p','На обоих устройствах нужен один код. Перед подключением приложение сохранит копию основной SQLite. Данные другого устройства сначала появятся в предварительном просмотре.'));
      const input=document.createElement('input');input.className='text-input';input.value=code;input.placeholder='Код с другого устройства';input.autocomplete='off';shell.append(input);
      shell.append(button('Создать код',()=>{input.value=ExpenseJournal.genCode();}),button('Подключить основную базу',async()=>{
        await sync.enable(input.value.trim());await sync.tick();await show();
      }));return;
    }
    shell.append(button('Показать код',()=>{const out=text('p',code);out.style.overflowWrap='anywhere';shell.append(out);}),
      button('Проверить обмен',async()=>{await sync.tick();await show();}));
    const v=sync.engine.view();
    if(!v.ids.length)return;
    const newRoots=sync.rootIds().some(id=>!sync.roots.includes(id));
    if(!newRoots&&!v.conflicts.length)return;
    shell.append(text('h3',newRoots?'Первоначальное объединение':'Одновременные изменения'));
    shell.append(text('p','Разные ID объединяются. Для совпадающих ID с разными значениями выбери вариант. Перед применением будет создана ещё одна копия SQLite.'));
    const choices=Object.create(null),preview=text('pre','');preview.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere';
    function previewState(){
      try{
        const map=new Map(v.map);
        for(const c of v.conflicts){if(choices[c.key]===undefined){preview.textContent='Выбери все спорные значения для расчёта результата';return;}
          const val=c.options[choices[c.key]].value;if(val===undefined)map.delete(c.key);else map.set(c.key,val);}
        const s=MainJournal.inflate(map),current=JSON.parse(sync.app.get());
        const changes=MainJournal.diff(MainJournal.flatten(current),map);
        preview.textContent='После объединения: счетов '+s.accounts.length+', операций '+s.tx.length+', обязательств '+s.obligations.length+'.\n'+
          changes.map(([k,value])=>k+': '+(value===null?'УДАЛЕНИЕ':value)).join('\n');
      }catch(e){preview.textContent='Нельзя применить: '+String(e);}
    }
    for(const c of v.conflicts){
      const block=document.createElement('section');block.append(text('h4',JSON.parse(c.key).join(' / ')));
      const select=document.createElement('select');select.className='text-input';select.append(new Option('Выбери вариант',''));
      c.options.forEach((o,i)=>{select.append(new Option(o.source+' · '+(o.value===undefined?'Удалено':o.value),String(i)));});
      select.onchange=()=>{if(select.value==='')delete choices[c.key];else choices[c.key]=Number(select.value);previewState();};
      block.append(select);shell.append(block);
    }
    shell.append(preview);previewState();
    shell.append(button('Применить показанное объединение',async()=>{
      if(!confirm('Применить показанные изменения основной базы? Выбранные варианты будут переданы на второе устройство.'))return;
      await sync.resolve(v.ids,choices);await sync.tick();await show();
    }));
  }
  const entry=document.getElementById('beta-budget-entry');entry.textContent='Синхронизация';entry.hidden=false;entry.onclick=()=>openDialog().catch(e=>{sync.report=String(e);if(status)status.textContent=sync.report;});
  // Visible and accessible notice for unresolved financial changes.
  const attention=document.createElement('div');attention.id='main-sync-attention';
  attention.style.cssText='display:none;align-items:center;flex-wrap:wrap;gap:12px;margin:0 24px 12px;padding:12px 14px;border:1px solid var(--warning);border-radius:12px;background:var(--panel);color:var(--text)';
  attention.setAttribute('role','status');attention.setAttribute('aria-live','polite');
  const attentionText=text('span','');attentionText.style.flex='1 1 220px';
  attention.append(attentionText,button('Разрешить',()=>openDialog()));
  document.querySelector('.topbar')?.after(attention);
  function updateAttention(){
    const v=sync.engine?.view(),count=v?.conflicts?.length||0;
    const initial=!!sync.engine&&sync.rootIds().some(id=>!sync.roots.includes(id));
    const visible=count>0||initial;
    attention.style.display=visible?'flex':'none';
    if(visible)attentionText.textContent=count
      ?'⚠ Конфликт синхронизации: '+count+'. Выбери нужную версию операции.'
      :'⚠ Найдены данные другого устройства. Подтверди первоначальное объединение.';
    entry.textContent=visible?'⚠ Синхронизация':(!/^(Папка проверена|Основная база подключена|Копия SQLite|Объединение сохранено|Синхронизация не подключена)/.test(sync.report)?'⚠ Синхронизация':'Синхронизация');
  }
  let polling=false;
  async function poll(){if(polling)return;polling=true;try{await sync.tick();}catch(e){sync.report=String(e);}finally{polling=false;if(shell.open&&status)status.textContent=sync.report;try{updateAttention();window.financeUpdateStorageStatus?.();}catch(e){entry.textContent='⚠ Синхронизация';}}}
  setInterval(poll,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll();});poll();
}
