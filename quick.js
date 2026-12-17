const quickNames={groceries:'Продукты',cigarettes:'Сигареты',water:'Вода',bakery:'Выпечка',readyfood:'Готовая еда',homegoods:'Хозтовары',hygiene:'Гигиена'};
const quickPaths={groceries:'M3 10h18l-3 10H6z M7 10l5-7 5 7 M10 13v4m4-4v4',cigarettes:'M2 16l17-6 1 4-17 6z M15 5q4 0 2-3',water:'M12 2Q-4 21 12 22Q28 21 12 2Z',bakery:'M2 18Q5 1 16 6q6 4 6 12l-5-2-4 2-5-3z M8 7l3 9m3-10 3 10',readyfood:'M4 3v7q3 4 6 0V3 M7 3v18m10-18q-5 10 0 11v7z',homegoods:'M2 11l10-9 10 9 M5 10v11h14V10 M10 21v-7h4v7',hygiene:'M8 5h9m-5-3h5v3m-7 2h5l3 3v11H6V10z'};
const palette=['#f78bb6','#f3ae60','#74c6f5','#efb66a','#69d7ac','#b5a4fc','#86dbbc'];
const neutralQuickPins=['groceries','transport','water','bakery','readyfood','homegoods','hygiene'];
let quickPins=JSON.parse(demoStorage.getItem('quick.pins')||'null')||Object.keys(quickNames);
function configureQuickStarter(snapshot){
 // A user-configured list, even [], always wins. The native snapshot is the
 // only source of the profile at boot; the ephemeral WebView fallback is not.
 if(demoStorage.getItem('quick.pins')!==null)return;
 if(snapshot.starterProfile==='neutral-v1')quickPins=neutralQuickPins.slice();
 else quickPins=Object.keys(quickNames);
 demoStorage.setItem('quick.pins',JSON.stringify(quickPins));
}
const quickAccountBalance=()=>round(state.accounts.filter(a=>!a.hidden&&!a.creditCard&&a.type!=='credit_card').reduce((sum,a)=>sum+balanceAt(a.id),0));
const quickStyles=JSON.parse(demoStorage.getItem('quick.styles')||'{}');
Object.assign(quickPaths,{
 services:'M2 8q10-10 20 0 M5 12q7-7 14 0 M8 16q4-4 8 0 M12 20h.1',
 mobile:'M7 2h10v20H7z M11 18h2',vpn:'M12 2l8 3v6q0 6-8 11-8-5-8-11V5z M8 11l3 3 5-6',
 subscriptions:'M3 5h18v14H3z M10 9l5 3-5 3z',pharmacy:'M4 12l8-8a5 5 0 017 7l-8 8a5 5 0 01-7-7z M8 9l7 7',
 cafe:'M3 9h13v6a6 6 0 01-12 0z M16 10h3q5 3-3 6 M3 22h15 M7 3v3m4-3v3',
 events:'M3 7l17-4 2 12-17 5-1-4q4-2-1-4z M14 9l1 5',
 transport:'M5 4h14v14H5z M5 11h14 M8 18v3m8-3v3 M8 14h1m6 0h1',
 fuel:'M3 21V4h10v17 M2 21h12 M5 6h6v6H5z M13 10h2q2 0 2 3v4q0 3 3 1V9l-4-4 M18 7v3h2',
 leisure:'M6 8h12q3 0 4 9t-6-1H8q-7 8-6 0t4-8z M6 12h5m-2.5-2.5v5 M16 11h1m2 3h1',
 haircut:'M8 15L19 3 M15 15L5 3 M8 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M22 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
 internet:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z M2 12h20 M12 2q-10 10 0 20 10-10 0-20z',
 other:'M3 4h10l8 8-9 9-9-9z M7 8h1'
});
// Quick icon catalog coverage for all 52 built-in financial categories.
// Keep specific IDs before parent fallbacks; personal quick.styles always wins.
// Paths use the existing monochrome SVG stroke and pastel palette.
Object.assign(quickPaths,{
 rent:'M8 14a5 5 0 1 1 5-5l9 0v4h-3v3h-3v3h-4z',
 utilities:'M9 18h6 M10 21h4 M8 14q-3-2-3-5a7 7 0 0 1 14 0q0 3-3 5l-1 4H9z',
 maintenance:'M3 21l10-10 M13 3l8 8-4 4-8-8z',
 food:'M3 10h18l-3 11H6z M7 10l5-7 5 7 M9 14v4m6-4v4',
 coffee:'M4 8h13v7a6 6 0 0 1-12 0z M17 9h2q4 3-2 6 M3 22h17 M8 2v3m4-3v3',
 nicotine:'M3 3h7v4q2-2 4 0V3h7v7h-4q-2 2 0 4h4v7h-7v-4q-2-2-4 0v4H3v-7h4q2-2 0-4H3z',
 taxi:'M5 7h14l2 9H3z M7 7l2-4h6l2 4 M3 16h18v4H3z M6 20v2m12-2v2',
 scooters:'M2 17h11l3-9h4 M16 8l4 9 M7 21a2 2 0 1 0 0-4a2 2 0 0 0 0 4 M19 21a2 2 0 1 0 0-4a2 2 0 0 0 0 4',
 health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 dentistry:'M5 4q3-3 7 0q4-3 7 0q3 3 1 10l-3 7q-2 2-3-2l-2-5-2 5q-1 4-3 2l-3-7Q2 7 5 4z',
 tests:'M10 3a7 7 0 1 0 0 14a7 7 0 0 0 0-14 M15 15l6 6 M10 6v8 M6 10h8',
 supplements:'M7 2c12 4 0 16 10 20 M17 2C5 6 17 18 7 22 M8 6h8 M6 11h12 M6 16h12 M8 20h8',
 cleaning:'M5 9h14l-2 12H7z M9 9V5h6v4 M11 2h5',
 shopping:'M4 8h16l-1 13H5z M9 9V6a3 3 0 0 1 6 0v3',
 clothes:'M8 4l4 2 4-2 6 5-4 3v9H6v-9L2 9z',
 shoes:'M3 16h6l4-7 3 1v5l5 2v4H3z M5 18h15',
 electronics:'M3 4h18v13H3z M9 21h6 M12 17v4',
 alcohol:'M6 2h12l-1 8q-1 4-5 4t-5-4z M12 14v7 M7 22h10',
 gifts:'M3 9h18v12H3z M2 6h20v3H2z M12 6v15 M12 6q-9-8-10 0 M12 6q9-8 10 0',
 collections:'M7 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M17 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M1 21v-3q0-5 6-5q6 0 6 5v3 M11 21v-3q0-5 6-5q6 0 6 5v3',
 learning:'M2 5l10-3 10 3v14l-10-3-10 3z M12 2v14',
 courses:'M2 8l10-5 10 5-10 5z M6 11v6q6 5 12 0v-6 M22 8v8',
 travel:'M4 7h16v14H4z M9 7V4a3 3 0 0 1 6 0v3 M8 10v9m8-9v9',
 hotels:'M3 21V8h18v13 M7 8V3h10v5 M7 13h4v4H7z M13 13h4v4h-4z',
 loans:'M3 9l9-6 9 6 M5 9v10 M9 9v10 M15 9v10 M19 9v10 M3 21h18 M2 8h20',
 personal_debts:'M7 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M17 11a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M1 21v-3q0-5 6-5q6 0 6 5v3 M11 21v-3q0-5 6-5q6 0 6 5v3'
});
Object.assign(quickPaths,{
 housing:quickPaths.homegoods,
 smoking:quickPaths.cigarettes,
 publictransport:quickPaths.transport,
 household:quickPaths.hygiene,
 games:quickPaths.leisure,
 presents:quickPaths.gifts,
 tickets:quickPaths.events
});
const planIcons=JSON.parse(demoStorage.getItem('quick.planIcons')||'{}');
const quickLabel=id=>quickStyles[id]?.name||quickNames[id]||cat(id).name;
function quickIcon(id,style=quickStyles[id]||{}){
 const icon=style.icon||(quickPaths[id]?id:cat(id).parent)||'other',color=palette.includes(style.color)?style.color:palette[Math.max(0,Object.keys(quickPaths).indexOf(icon))%palette.length];
 return `<svg aria-hidden="true" viewBox="0 0 24 24" style="color:${color}"><path d="${quickPaths[icon]||quickPaths.other}"/></svg>`;
}
function quickTile(id){return `<button type="button" data-qcat="${esc(id)}">${quickIcon(id)}<span class="qtile-label">${esc(quickLabel(id))}</span></button>`;}
function quickPlans(expanded=false){
 const due=visibleTransactions().filter(t=>t.status==='planned'&&t.type==='expense'&&t.date<=TODAY).sort((a,b)=>a.date.localeCompare(b.date));
 if(!due.length)return '';
 const today=due.filter(t=>t.date===TODAY);
 const overdue=due.filter(t=>t.date<TODAY);
 function row(t){
  const late=t.date<TODAY;
  const key=t.id && 'plan:'+t.id;
  const icon=quickIcon(t.category,{...quickStyles[t.category],...(key && planIcons[key]?{icon:planIcons[key]}:{})});
  const picker=expanded && key?`<label>Значок платежа<select data-plan-key="${esc(key)}"><option value="">Как у категории</option>${Object.keys(quickPaths).map(id=>`<option value="${id}" ${id===planIcons[key]?'selected':''}>${esc(quickLabel(id))}</option>`).join('')}</select></label>`:'';
  return `<div class="qline ${late?'qlate':''}">${icon}<span><b>${esc(t.title||quickLabel(t.category))}</b><small>${late?'Просрочен':'Сегодня'} · ${esc(dateShort(t.date))}</small>${expanded?`<small>Категория · ${esc(cat(t.category).name)}</small>`: ''}</span><b>${money(t.amount)}</b></div>${picker}`;
 }
 function section(title,items){
  return items.length?`<section><h3>${title}</h3>${items.map(row).join('')}</section>`:'';
 }
 if(expanded)return section('Просрочено',overdue)+section('Сегодня',today);
 return `<button class="qplan" onclick="quickPlanList()"><b>${today.length?'Сегодня по плану':'Просроченные платежи'}</b><small>Сегодня: ${today.length} · <span class="${overdue.length?'qlate-count':''}">Просрочено: ${overdue.length}</span></small>${row(today[0]||overdue[0])}</button>`;
}
function quickPlanList(){modal('<div class="quick qeditor"><h2>Плановые платежи</h2>'+quickPlans(true)+'<button data-action="close-modal">Готово</button></div>');
 document.querySelectorAll('[data-plan-key]').forEach(select=>select.onchange=()=>{
  const key=select.dataset.planKey;
  if(select.value)planIcons[key]=select.value;else delete planIcons[key];
  demoStorage.setItem('quick.planIcons',JSON.stringify(planIcons));render();quickPlanList();
 });
}
function quickGrid(expanded=false){
 // Collapsed: first seven pins and expand. Expanded: remaining pins first,
 // then category picker and collapse as the last tile (owner issue #21).
 const hidden=Math.max(0,quickPins.length-7);
 const pinned=quickPins.slice(0,7).map(quickTile).join('');
 const morePinned=expanded?quickPins.slice(7).map(quickTile).join(''):'';
 const all=expanded?'<button type="button" data-qmore>•••<small>Все категории</small></button>':'';
 const description=expanded?'Свернуть категории':hidden?'Показать ещё '+hidden+' закреплённых категорий':'Открыть дополнительные категории';
 const toggle=`<button type="button" data-qexpand aria-expanded="${expanded}" aria-label="${description}">•••<small>${expanded?'Свернуть':hidden?'Ещё '+hidden:'Ещё'}</small></button>`;
 return '<div class="qgrid">'+pinned+(expanded?morePinned+all+toggle:toggle)+'</div>';
}
function quickPeriodLabel(){
 const [year,month]=UI.period.split('-').map(Number);
 const name=quickMonths[month-1];
 return name+' '+year;
}
const quickMonths=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
function quickChoosePeriod(){
 const [year,month]=UI.period.split('-').map(Number);
 modal(`<div class="quick qeditor"><h2>Выбрать период</h2><label>Месяц<select id="qmonth">${quickMonths.map((m,i)=>`<option value="${i+1}" ${i+1===month?'selected':''}>${m}</option>`).join('')}</select></label><label>Год<input id="qyear" type="number" inputmode="numeric" min="1000" max="9999" required value="${year}"></label><button id="qperiod-apply">Применить</button><button data-action="close-modal">Отмена</button></div>`);
 document.querySelector('#qperiod-apply').onclick=()=>{
  const y=document.querySelector('#qyear');
  if(!y.reportValidity())return;
  UI.period=String(y.valueAsNumber)+'-'+document.querySelector('#qmonth').value.padStart(2,'0');
  closeModal();render();
 };
}
function quickModeMenu(mode){
 return `<select aria-label="Режим Jason" class="qmode" onchange="demoStorage.setItem('quick.view',this.value);render()"><option value="quick">Quick</option><option value="advanced" ${mode==='advanced'?'selected':''}>Advanced</option></select>`;
}
function quickHome(){
 const groups=new Map();
 for(const t of txInPeriod(UI.period).filter(t=>t.status==='actual'&&t.type==='expense'))for(const a of allocations(t))groups.set(a.category,(groups.get(a.category)||0)+a.amount);
 const sorted=[...groups].sort((a,b)=>b[1]-a[1]),sum=spending();let end=0;
 const stops=sorted.map(([,v],i)=>{let start=end;end+=v/sum*100;return palette[i%7]+' '+start+'% '+end+'%'});
 return `<div class="quick"><header class="qhead"><b>💎 Jason</b>${quickModeMenu('quick')}<button class="qperiod" onclick="quickChoosePeriod()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v16H3z M3 10h18 M7 3v4m10-4v4"/></svg>${quickPeriodLabel()} ▾</button></header>${openingUnconfirmed()?setupNotice():''}<article>На всех счетах<strong>${balanceLabel(quickAccountBalance())}</strong></article><section class="qchart"><div class="qring" style="background:${sum?'conic-gradient('+stops.join(',')+')':'#30313c'}"><span>Потрачено<b>${money(sum)}</b></span></div><div>${sorted.slice(0,5).map(([id,v],i)=>'<p><i style="background:'+palette[i%7]+'"></i>'+esc(quickLabel(id))+' '+Math.round(v/sum*100)+'%</p>').join('')}</div></section>${quickPlans()}<header><b>Быстрые категории</b><button onclick="quickSettings()">Изменить</button></header>${quickGrid()}<div class="qactions"><button onclick="quickExpense()">− Расход</button><button onclick="txModal('income')">＋ Доход</button></div><article><b>Последние операции</b>${ordered(state.tx.filter(t=>t.status==='actual')).slice(0,4).map(txRow).join('')||'<p>Пока нет операций</p>'}</article></div>`;
}
function quickSettings(){
 const rows=quickPins.map((id,i)=>`<div class="qline qpinrow"><button data-edit="${esc(id)}">${quickIcon(id)}<span>${esc(quickLabel(id))}</span></button><button title="Выше" onclick="quickPin(${i},-1)">↑</button><button title="Ниже" onclick="quickPin(${i},1)">↓</button><button aria-label="Открепить" onclick="quickPin(${i},0)">×</button></div>`).join('');
 modal(`<div class="quick qeditor"><h2>Быстрые категории</h2>${rows}<button id="qaddpin">Закрепить категорию</button><button data-action="close-modal">Готово</button></div>`);
 document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>quickEdit(b.dataset.edit));
 document.querySelector('#qaddpin').onclick=()=>quickOther(id=>{quickPins.push(id);quickPersist();},id=>!quickPins.includes(id));
}
function quickEdit(id){
 const draft={icon:quickPaths[id]?id:'other',color:palette[0],...quickStyles[id]};
 modal(`<div class="quick qeditor"><h2>Редактировать категорию</h2><label>Название<input id="qname" maxlength="60" value="${esc(quickLabel(id))}"></label><h3>Иконка</h3><div class="qgrid">${Object.keys(quickPaths).map(icon=>`<button data-icon="${icon}" aria-label="${esc(quickLabel(icon))}">${quickIcon(id,{icon,color:draft.color})}</button>`).join('')}</div><h3>Цвет акцента</h3><div class="qcolors">${palette.map(color=>`<button data-color="${color}" aria-label="${color}" style="background:${color}"></button>`).join('')}</div><button id="qapply" class="qsave">Сохранить</button><button onclick="quickSettings()">Назад</button></div>`);
 const refresh=()=>document.querySelectorAll('[data-icon],[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.icon===draft.icon||b.dataset.color===draft.color)));
 document.querySelectorAll('[data-icon],[data-color]').forEach(b=>b.onclick=()=>{Object.assign(draft,b.dataset);refresh();});
 refresh();
 document.querySelector('#qapply').onclick=()=>{draft.name=document.querySelector('#qname').value.trim();quickStyles[id]=draft;demoStorage.setItem('quick.styles',JSON.stringify(quickStyles));render();quickSettings();};
}
function quickPersist(){demoStorage.setItem('quick.pins',JSON.stringify(quickPins));render();quickSettings();}
function quickPin(i,dir){if(!dir)quickPins.splice(i,1);else if(quickPins[i+dir])[quickPins[i],quickPins[i+dir]]=[quickPins[i+dir],quickPins[i]];quickPersist();}
function quickReceiptStatus(total,assigned){
 if(!(total>0))return 'Укажи сумму чека';
 const left=round(total-assigned);
 return 'Распределено '+money(assigned)+' · '+(left<0?'Превышение на '+money(-left):'Осталось '+money(left));
}
function sizeQuickViewport(){
 const layer=document.querySelector('.quick-viewport');
 const dialog=document.querySelector('dialog.qdialog[open]');
 if(!layer&&!dialog)return;
 const viewport=window.visualViewport;
 const height=viewport?.height??window.innerHeight;
 const scale=(window.devicePixelRatio||1)*(viewport?.scale||1);
 const nativeHeight=window.jasonImeVisiblePx>0?window.jasonImeVisiblePx/scale:height;
 if(dialog){
  dialog.style.setProperty('--qdialog-top',((viewport?.offsetTop??0)+6)+'px');
  dialog.style.setProperty('--qdialog-height',Math.max(1,Math.min(height,nativeHeight)-12)+'px');
 }
 if(!layer)return;
 layer.style.top=(viewport?.offsetTop??0)+'px';
 layer.style.height=Math.min(height,nativeHeight)+'px';
 revealQuickPrice();
}
function revealQuickPrice(){
 const field=document.activeElement;
 if(field?.matches('.qform input:not([hidden]), .qform select:not([hidden])'))field.scrollIntoView({block:'nearest'});
}
window.addEventListener?.('resize',sizeQuickViewport);
window.visualViewport?.addEventListener('resize',sizeQuickViewport);
window.visualViewport?.addEventListener('scroll',sizeQuickViewport);
function focusQuickPrice(field){
 if(!field)return;
 field.focus({preventScroll:true});
 field.select();
 revealQuickPrice();
}
// Work in integer kopecks until the boundary with the shared transaction model.
function quickCents(value){
 const match=/^(\d+)(?:[.,](\d{1,2}))?$/.exec(String(value).trim());
 if(!match)return null;
 const cents=Number(match[1])*100+Number((match[2]||'').padEnd(2,'0'));
 return Number.isSafeInteger(cents)&&Math.round(cents/100*100)===cents?cents:null;
}
function quickReceiptRow(item,index,raw){
 const unit=item.mode==='unit';
 const heading='<button type="button" class="qrow-category" data-row-category="'+index+
  '" aria-label="Изменить категорию: '+esc(quickLabel(item.category))+'">'+quickIcon(item.category)+
  '<b>'+esc(item.name||quickLabel(item.category))+'</b>'+(item.name?'<small>'+esc(quickLabel(item.category))+'</small>':'')+'</button>';
 const field=`<input aria-label="${unit?'Цена':'Сумма'}" inputmode="decimal" value="${esc(raw)}" data-price="${index}">`;
 const remove=`<button type="button" data-remove="${index}" aria-label="Удалить позицию">×</button>`;
 if(!unit)return `<article>${heading}${field}${remove}</article>`;
 return `<article class="qunit"><div class="qunit-heading">${heading}</div><div class="qunit-controls">${field}<button type="button" data-minus="${index}" aria-label="Уменьшить количество">−</button><span>${esc(item.qty)}</span><button type="button" data-plus="${index}" aria-label="Увеличить количество">＋</button>${remove}</div></article>`;
}

// Called only for a journaled Quick intent. A newer SQLite snapshot must never
// be replaced by an older whole-state backup simply to replay one purchase.
function quickRecoveryNeeded(current,pending,intent){
 const index=pending.tx.findIndex(row=>row.id===intent.id);
 const purchase=pending.tx[index],existing=current.tx.find(row=>row.id===intent.id);
 const before={...pending,tx:[...pending.tx]};
 if(intent.kind==='delete'){
  if(purchase||intent.original?.id!==intent.id||!Number.isInteger(intent.index)||
     intent.index<0||intent.index>before.tx.length)throw Error('Неверная копия удаления Quick');
  if(!existing)return false;
  before.tx.splice(intent.index,0,intent.original);
 }else{
  if(!purchase)throw Error('Страховочная копия не соответствует операции Quick');
  if(existing&&MainJournal.json(existing)===MainJournal.json(purchase))return false;
  if(intent.kind==='edit'){
   if(intent.original?.id!==intent.id||index!==intent.index)throw Error('Неверная копия изменения Quick');
   before.tx[index]=intent.original;
  }else{
   if(index!==before.tx.length-1)throw Error('Неверная копия добавления Quick');
   before.tx.pop();
  }
 }
 if(intent.addedBakery)before.customCategories=before.customCategories.filter(c=>c.id!==bakeryCategory.id);
 if(MainJournal.json(before)===MainJournal.json(current))return true;
 const discard=confirm('После попытки записи база изменилась. Оставить текущую базу и отказаться от страховочной копии этой покупки? Отмена сохранит копию и заблокирует запись.');
 if(discard)return false;
 throw Error('Страховочная копия Quick сохранена. Проверь актуальную базу и копию перед восстановлением.');
}

// Called inside MainSync.run. Bind the native commit to exactly the bytes read
// here, even when a native writer bypasses the JavaScript queue.
function quickCheckpoint(){
 return {group:mainSync.engine?.pair.group??null,heads:[...mainSync.heads],roots:[...mainSync.roots]};
}
async function quickWriteGuard(before,checkpoint){
 const raw=await nativeInvoke('sqlite_read_existing',{purpose:'compare'});
 if(!raw)throw Error('Не удалось проверить исходную базу');
 const stored=JSON.parse(raw);
 const comparable=mainSync.engine?stored:normalizeState(stored);
 if((checkpoint&&MainJournal.json(checkpoint)!==MainJournal.json(quickCheckpoint()))||
    MainJournal.json(comparable)!==before||MainJournal.json(state)!==before ||
    (mainSync.engine&&MainJournal.json(mainSync.baseline)!==before))
  throw Error('QUICK_BASE_CHANGED');
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
 return {digest:btoa(String.fromCharCode(...new Uint8Array(digest))),
  heads:[...mainSync.heads],roots:[...mainSync.roots]};
}
function quickBlocksRestore(){
 return !!document.getElementById('tx-form')?.quickSubmit ||
  !!(demoStorage.getItem(QUICK_PENDING_KEY)&&demoStorage.getItem(SQLITE_PENDING_KEY));
}
function prepareNativeSQLiteRestore(){
 if(sqliteMode!=='ready'||quickBlocksRestore())return false;
 sqliteMode='restoring';document.body.inert=true;return true;
}

// Keep the candidate outside live balances. A rejected bridge reply alone cannot
// distinguish a rollback from a commit whose acknowledgement was interrupted.
function quickWriter(form,refresh){
 const message=form.querySelector('#form-error');
 const restart=form.querySelector('#qrestart');
 const edit=form.querySelector('#qedit');
 const button=form.querySelector('.qsave');
 let attempt=null, busy=false,phase='edit';
 function controls(){
  form.quickLocked=phase!=='edit';
  // Retry verifies or reuses the staged bytes, even if a deleted draft had empty inputs.
  form.noValidate=form.quickLocked;
  form.querySelector('.qscroll').inert=form.quickLocked;
  form.closest('.modal').querySelector('.close-button').disabled=form.quickLocked;
  edit.hidden=phase!=='retry';
  button.textContent=busy?'Записываем…':phase==='retry'?'Повторить запись':phase==='unknown'?'Проверить запись':'✓ Готово';
  button.disabled=busy||phase==='restart';
 }
 function clearMarker(){
  if(nativeInvoke&&demoStorage.getItem(SQLITE_PENDING_KEY)===attempt.json){
   demoStorage.removeItem(SQLITE_PENDING_KEY);
   demoStorage.removeItem(QUICK_PENDING_KEY);
  }
 }
 edit.onclick=()=>{
  try{clearMarker();}catch{message.textContent='Не удалось обновить страховочную копию. Перезапусти приложение.';return;}
  phase='edit';attempt=null;message.textContent='';controls();refresh();
 };
 restart.onclick=()=>location.reload();
 function finish(){
  state=attempt.state;
  if(nativeInvoke){
   try{demoStorage.setItem(KEY,attempt.json);clearMarker();}catch{storageWorks=false;}
  }
  form.quickLocked=false;
  closeModal();render();toast(attempt.deleting?'✓ Расход удалён':'✓ Расход записан');
  document.querySelector('#toast-region .toast')?.classList.add('qsuccess');
 }
 function changed(){
  phase='restart';restart.hidden=false;
  message.textContent='База изменилась. Страховочная копия сохранена. Открой базу заново для сверки покупки.';
 }
 async function verify(){
  const raw=await mainSync.run(()=>nativeInvoke('sqlite_read_existing'));
  if(!raw)throw Error('Нет подтверждения хранилища');
  const stored=MainJournal.json(JSON.parse(raw));
  if(stored===MainJournal.json(attempt.state)){
   if(mainSync.engine){
    // Reopen the authoritative checkpoint and journal before accepting another write.
    phase='restart';restart.hidden=false;
    message.textContent='Операция найдена в SQLite. Открой базу заново для загрузки журнала.';
   }else{mainSync.baseline=attempt.state;finish();}
  }else if(stored===attempt.before&&MainJournal.json(state)===attempt.before){
   phase='retry';message.textContent='SQLite не записала операцию. Можно повторить запись или изменить покупку.';
  }else{changed();}
 }
 return async function submit(transaction,deleting=false){
  if(!form.isConnected||busy||phase==='restart'||(nativeInvoke&&sqliteMode!=='ready'))return;
  if(nativeInvoke&&!form.quickLocked)form.quickWriteBase=JSON.stringify(state);
  busy=true;
  const checkOnly=phase==='unknown';
  phase='writing';controls();restart.hidden=true;
  message.textContent=checkOnly?'Проверяем SQLite…':'';
  const timer=setTimeout(()=>{
   message.textContent='SQLite ещё не ответила. Дождись записи. Если ожидание продолжается, закрой Jason и открой его заново для проверки страховочной копии.';
  },10000);
  try{
   if(!attempt){
    if(nativeInvoke){
     await mainSync.queue;
     if(demoStorage.getItem(SQLITE_PENDING_KEY)!==null){
      restart.hidden=false;
      throw Error('Предыдущая запись ожидает восстановления. Открой базу заново.');
     }
    }
    const original=form.quickOriginal;
    const index=state.tx.findIndex(row=>row.id===transaction.id);
    if(original){
     if(index<0||MainJournal.json(state.tx[index])!==MainJournal.json(original))
      throw Error('Покупка изменилась. Открой актуальную версию.');
    }else if(deleting||index>=0)throw Error('Покупка с этим ID уже есть в истории. Открой её для проверки.');
    const candidate={...state,tx:[...state.tx]};
    if(deleting)candidate.tx.splice(index,1);
    else if(original)candidate.tx[index]=transaction;
    else candidate.tx.push(transaction);
    if(!deleting&&(transaction.category===bakeryCategory.id||transaction.splits?.some(x=>x.category===bakeryCategory.id)) &&
       !state.customCategories.some(c=>c.id===bakeryCategory.id)){
     candidate.customCategories=[...state.customCategories,{...bakeryCategory}];
    }
    const json=JSON.stringify(candidate);
    const checkpoint=nativeInvoke?quickCheckpoint():null;
    if(nativeInvoke){
     // Store the small discriminator first. A crash here leaves no replayable purchase.
     demoStorage.setItem(QUICK_PENDING_KEY,JSON.stringify({id:transaction.id,checkpoint,...(original?{kind:deleting?'delete':'edit',original,index}:{}),addedBakery:candidate.customCategories!==state.customCategories}));
     try{demoStorage.setItem(SQLITE_PENDING_KEY,json);}
     catch(error){
      if(demoStorage.getItem(SQLITE_PENDING_KEY)===null)demoStorage.removeItem(QUICK_PENDING_KEY);
      throw error;
     }
    }
    attempt={json,deleting,checkpoint,state:JSON.parse(json),before:MainJournal.json(state)};
   }
   if(checkOnly){await verify();return;}
   if(nativeInvoke){
    try{
     const write=mainSync.save(attempt.json,()=>quickWriteGuard(attempt.before,attempt.checkpoint));
     // Keep the shared drain usable after failure; Quick awaits the original result.
     sqliteWrites=write.catch(()=>{});
     await write;
    }
    catch(error){
     if(String(error).includes('QUICK_BASE_CHANGED'))changed();
     else{phase='unknown';await verify();}
     return;
    }
   }else{demoStorage.setItem(KEY,attempt.json);}
   finish();
  }catch(error){
   if(nativeInvoke && attempt){
    phase='unknown';restart.hidden=false;
    message.textContent='Результат не подтверждён. Проверь запись или открой базу заново. Черновик сохранён.';
   }else{
    phase='edit';attempt=null;message.textContent='Запись не начата. '+error.message;
   }
  }finally{
   clearTimeout(timer);busy=false;
   if(form.isConnected){controls();if(phase==='edit')refresh();}
  }
 };
}
const QUICK_DRAFT_KEY='quick.expense-draft.v1';
function resumeQuickDraft(){
 try{
  const raw=demoStorage.getItem(QUICK_DRAFT_KEY);
  if(!raw)return;
  const draft=JSON.parse(raw);
  const existing=state.tx.find(tx=>tx.id===draft.id);
  if(draft.original&&(!existing||MainJournal.json(existing)!==MainJournal.json(draft.original))){
   toast('Исходная покупка изменилась. Проверь историю.');return;
  }
  if(!draft.original&&existing){demoStorage.removeItem(QUICK_DRAFT_KEY);return;}
  if(typeof draft.id!=='string'||!Array.isArray(draft.items)||!Array.isArray(draft.linePrices??draft.prices))
   throw Error('Некорректный черновик');
  quickExpense(null,draft,existing);
 }catch{toast('Не удалось открыть сохранённый черновик расхода');}
}
function quickExpense(initial,draft=null,original=null){
 if(sqliteMode!=='ready'&&sqliteMode!=='web')return;
 txModal('expense',original?.id);
 const f=document.getElementById('tx-form');
 f.quickOriginal=original?structuredClone(original):null;
 f.className='quick qform';
 f.closest('.modal').querySelector('h2').textContent=original?'Изменить покупку':'Расход';
 f.closest('.modal-backdrop').classList.add('quick-viewport');
 document.querySelector('.shell').inert=true;
 const {amount,accountId:account,category}=f.elements;
 const hidden=['id','type','status','date','title','toAccountId','category'].map(key=>f.elements[key]);
 f.replaceChildren(...hidden);
 hidden.forEach(el=>el.hidden=true);
 // One identity per form, including an explicit correction after a failed write.
 f.elements.id.value=draft?.id??original?.id??crypto.randomUUID();
 f.insertAdjacentHTML('beforeend',`<div class="qscroll">
  <div class="qtabs"><button type="button" id="qone">Одна покупка</button><button type="button" id="qmix">Смешанный чек</button></div>
  <label for="tx-amount" id="qamount-label">Сумма, ₽</label><div id="qamount-slot"></div>
  <button type="button" id="qauto" hidden>Считать по позициям</button>
  <label id="qaccount">Счёт</label>
  <div class="qtabs" id="qallocation" hidden><button type="button" id="qadd">Добавить позицию</button><button type="button" id="qrest">Назначить остаток</button></div>
  ${quickGrid()}<div id="qrows"></div>
  ${original?'<details id="qdetails"><summary>Параметры покупки</summary></details><button type="button" id="qdelete">Удалить покупку</button>':''}</div>
  <footer class="qfooter"><div id="qsummary" role="status"></div><div id="form-error" role="alert"></div>
  <button type="button" id="qedit" hidden>Изменить покупку</button><button type="button" id="qrestart" hidden>Открыть базу заново</button>
  <button type="submit" class="qsave">✓ Готово</button></footer>`);
 amount.type='text';amount.placeholder='0,00';f.querySelector('#qamount-slot').append(amount);
 f.querySelector('#qaccount').append(account);
 if(original){
  const details=f.querySelector('#qdetails');
  for(const [key,label] of [['title','Название'],['date','Дата'],['status','Статус']]){
   const field=f.elements[key],wrapper=document.createElement('label');
   wrapper.textContent=label;field.hidden=false;wrapper.append(field);details.append(wrapper);
  }
  // An archived account remains selectable for its historical purchase.
  if(!account.value&&state.accounts.some(a=>a.id===original.accountId)){
   account.add(new Option(acc(original.accountId).name,original.accountId));account.value=original.accountId;
  }
 }
 const rows=f.querySelector('#qrows'),summary=f.querySelector('#qsummary'),saveButton=f.querySelector('.qsave');
 const autoButton=f.querySelector('#qauto'),restButton=f.querySelector('#qrest');
 const rawPrices=new Map();
 let selected=initial||'groceries',singleQty=1,singleAmount='',manualAmount='',auto=false,assignRest=false;
 let mounted=false;
 const mixed=()=>draftReceipt.enabled;
 function remember(){
  if(!mounted||f.quickLocked)return;
  try{
   demoStorage.setItem(QUICK_DRAFT_KEY,JSON.stringify({id:f.elements.id.value,
    original:f.quickOriginal,account:account.value,selected,singleQty,singleAmount:mixed()?singleAmount:amount.value,
    mixed:mixed(),auto,manualAmount,assignRest,items:draftReceipt.items,linePrices:draftReceipt.items.map(item=>rawPrices.get(item)??null),
    date:f.elements.date.value,status:f.elements.status.value,title:f.elements.title.value}));
  }catch{f.querySelector('#form-error').textContent='Не удалось сохранить черновик на устройстве';}
 }
 function amountOf(item){
  const cents=quickCents(item.amount);
  if(item.mode==='unit'){
   const unit=quickCents(rawPrices.get(item)??item.unitPrice);
   if(!(unit>0)||!(item.qty>0)||(wholeUnit(item.unit)&&!Number.isSafeInteger(item.qty))||cents!==Math.round(unit*item.qty))return null;
  }
  return cents;
 }
 function totals(){
  let sum=0;
  let invalid=null;
  for(const item of draftReceipt.items){
   const cents=amountOf(item);
   if(!(cents>0)){invalid??=item;continue;}
   sum+=cents;
  }
  const exact=Number.isSafeInteger(sum)&&quickCents(sum/100)===sum;
  const total=mixed()&&auto?(draftReceipt.items.length&&!invalid&&exact?sum:null):quickCents(amount.value);
  const left=total===null||!exact?null:total-sum;
  return {sum,total,left,invalid,exact};
 }
 function valid(t){
  return !!account.value&&t.total>0&&(!mixed()||(draftReceipt.items.length>0&&t.exact&&!t.invalid&&t.left===0));
 }
 function refresh(){
  const t=totals();
  if(mixed()&&auto)amount.value=t.total===null?'':String(t.total/100);
  if(!mixed())summary.textContent=quickLabel(selected)+(t.total>0?' · '+money(t.total/100):amount.value?' · Укажи корректную сумму':'');
  else if(t.invalid)summary.textContent='Итого '+(t.total>0?money(t.total/100):'—')+' · Укажи сумму для „'+(t.invalid.name||quickLabel(t.invalid.category))+'“ или удали позицию';
  else if(!(t.total>0)||!t.exact)summary.textContent=auto?'Добавь позиции с корректной суммой':'Укажи корректную сумму чека';
  else summary.textContent='Итого '+money(t.total/100)+' · '+(t.left===0?'Чек распределён':quickReceiptStatus(t.total/100,t.sum/100));
  rows.querySelectorAll('[data-price]').forEach((el,i)=>{
   const invalid=!(amountOf(draftReceipt.items[i])>0);
   el.setAttribute('aria-invalid',String(invalid));el.closest('article').classList.toggle('qinvalid',invalid);
  });
  amount.setAttribute('aria-invalid',String(!!amount.value&&!(t.total>0)));
  restButton.disabled=!(t.left>0)||auto;
  restButton.textContent=t.left>0?'Остаток '+money(t.left/100)+' в категорию':'Назначить остаток';
  f.querySelector('#qadd').setAttribute('aria-pressed',String(!assignRest));
  restButton.setAttribute('aria-pressed',String(assignRest));
  f.querySelectorAll('[data-qcat]').forEach(tile=>{
   tile.disabled=mixed()&&assignRest&&restButton.disabled;
   if(!mixed())tile.setAttribute('aria-pressed',String(tile.dataset.qcat===selected));
   else tile.removeAttribute('aria-pressed');
  });
  f.querySelector('#qamount-label').textContent=!mixed()?'Сумма, ₽':auto?'Итого по позициям, ₽':'Сумма оплаты, ₽';
  amount.readOnly=mixed()&&auto;
  autoButton.hidden=!mixed();
  autoButton.textContent=auto?'Ввести сумму вручную':'Считать по позициям';
  saveButton.disabled=!valid(t);
  autoButton.setAttribute('aria-pressed',String(auto));
  remember();
 }
 function draw(){
  if(mixed())rows.innerHTML=draftReceipt.items.map((item,i)=>quickReceiptRow(item,i,rawPrices.get(item)??(item.mode==='unit'?item.unitPrice:item.amount)??'')).join('');
  else{
   const preset=state.presets.find(p=>p.category===selected);
   rows.innerHTML=preset?`<article>${esc(preset.name)} · ${money(preset.price)} <button type="button" id="qsingleminus" aria-label="Уменьшить количество">−</button> ${singleQty} <button type="button" id="qsingleplus" aria-label="Увеличить количество">＋</button></article>`:'';
  }
  refresh();
 }
 function mode(next){
  if(next!==mixed()){
   if(!mixed())singleAmount=amount.value;
   draftReceipt.enabled=next;
   amount.value=next?manualAmount:singleAmount;
  }
  category.value=selected;
  f.querySelector('#qallocation').hidden=!next;
  for(const id of ['qone','qmix'])f.querySelector('#'+id).setAttribute('aria-pressed',String(next===(id==='qmix')));
  draw();
 }
 function pick(id){
  if(!mixed()){
   selected=id;category.value=id;singleQty=1;
   const preset=state.presets.find(p=>p.category===id);
   if(preset)amount.value=preset.price;
   draw();focusQuickPrice(amount);return;
  }
  const items=draftReceipt.items;
  const rest=assignRest?totals().left:null;
  if(assignRest&&(auto||!(rest>0)))return;
  const preset=state.presets.find(p=>p.category===id);
  function separate(){
   const row={id:crypto.randomUUID(),category:id,mode:'amount',amount:rest===null?null:rest/100};
   if(rest===null&&preset)Object.assign(row,{mode:'unit',presetId:preset.id,name:preset.name,
    unit:preset.unit,qty:1,unitPrice:preset.price,amount:preset.price});
   items.push(row);draw();
   if(rest===null)focusQuickPrice(rows.querySelector('[data-price="'+(items.length-1)+'"]'));
  }
  const matches=items.map((item,i)=>({item,i})).filter(({item})=>item.category===id);
  if(!matches.length){separate();return;}
  const choices=matches.map(({item,i})=>{
   const unit=item.mode==='unit';
   const cents=quickCents(item.unitPrice);
   const disabled=unit&&(!(cents>0)||(rest!==null&&rest%cents!==0));
   return '<button type="button" data-append="'+i+'" '+(disabled?'disabled':'')+'>'+
    esc(item.name||quickLabel(id))+' · '+esc(money(item.amount))+
    (unit?' · '+esc(item.qty)+' × '+esc(money(item.unitPrice)):'')+'</button>';
  }).join('');
  const dialog=quickDialog(quickLabel(id),'Дополнить существующую позицию'+
   (rest===null&&matches.some(({item})=>item.mode!=='unit')?
    '<label>Добавить сумму, ₽<input id="qextra" inputmode="decimal"></label>':'')+choices+
   '<button type="button" id="qseparate">Создать отдельную позицию</button><p role="alert"></p>');
  dialog.querySelector('#qseparate').onclick=()=>{dialog.close();separate();};
  for(const b of dialog.querySelectorAll('[data-append]'))b.onclick=()=>{
   const item=items[Number(b.dataset.append)];
   if(item.mode==='unit'){
    const step=rest===null?1:rest/quickCents(item.unitPrice);
    item.qty=round(item.qty+step);updateLine(item,rawPrices.get(item)??String(item.unitPrice));
   }else{
    const extra=rest??quickCents(dialog.querySelector('#qextra').value);
    const previous=amountOf(item);
    const total=(previous??0)+extra;
    if(!(extra>0)||(previous===null&&rawPrices.get(item))||!Number.isSafeInteger(total)||quickCents(total/100)!==total){
     dialog.querySelector('[role=alert]').textContent='Проверь сумму позиции и добавляемую сумму';return;
    }
    updateLine(item,String(total/100));
   }
   dialog.close();draw();
  };
 }
 function updateLine(item,value){
  const cents=quickCents(value);
  const line=Math.round(cents*(item.mode==='unit'?item.qty:1));
  rawPrices.set(item,value);
  if(item.mode==='unit')item.unitPrice=cents===null?null:cents/100;
  item.amount=cents>0&&Number.isSafeInteger(line)&&quickCents(line/100)===line?line/100:null;
 }
 f.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||f.quickLocked)return;
  if(b.hasAttribute('data-qexpand')){b.closest('.qgrid').outerHTML=quickGrid(b.getAttribute('aria-expanded')!=='true');refresh();return;}
  if(b.dataset.rowCategory!==undefined){
   const item=draftReceipt.items[Number(b.dataset.rowCategory)];
   quickOther(id=>{item.category=id;draw();});return;
  }
  if(b.dataset.qcat){pick(b.dataset.qcat);return;}
  if(b.hasAttribute('data-qmore')){quickOther(pick);return;}
  switch(b.id){
   case 'qdelete':{
    const dialog=quickDialog('Удалить покупку?','<p>'+esc(original.title||quickLabel(original.category))+
     '</p><p>'+esc(money(original.amount))+' · '+esc(original.date)+' · '+esc(acc(original.accountId).name)+
     '</p><p>Покупка исчезнет из истории. Остаток счёта будет пересчитан.</p><button type="button" id="qconfirm-delete">Удалить покупку</button>');
    dialog.querySelector('#qconfirm-delete').onclick=()=>{dialog.close();f.quickSubmit(original,true);};
    return;
   }
   case 'qone': case 'qmix':mode(b.id==='qmix');return;
   case 'qauto':
    if(!mixed())return;
    if(!auto){manualAmount=amount.value;auto=true;}
    else{auto=false;amount.value=manualAmount;}
    assignRest=false;refresh();return;
   case 'qadd': case 'qrest':assignRest=b===restButton;refresh();return;
   case 'qsingleplus': case 'qsingleminus':
    singleQty=Math.max(1,singleQty+(b.id==='qsingleplus'?1:-1));
    amount.value=round(state.presets.find(p=>p.category===selected).price*singleQty);draw();return;
  }
  for(const key of ['plus','minus','remove'])if(key in b.dataset){
   const index=Number(b.dataset[key]),item=draftReceipt.items[index];
   if(key==='remove'){rawPrices.delete(item);draftReceipt.items.splice(index,1);}
   else{const step=wholeUnit(item.unit)?1:0.01;item.qty=round(Math.max(step,item.qty+(key==='plus'?step:-step)));updateLine(item,rawPrices.get(item)??String(item.unitPrice??''));}
   draw();return;
  }
 };
 rows.addEventListener('click',e=>{
  if(!e.target.closest('button,input'))focusQuickPrice(e.target.closest('article')?.querySelector('[data-price]'));
 });
 f.oninput=e=>{
  if(f.quickLocked)return;
  if(e.target===amount&&mixed()&&!auto)manualAmount=amount.value;
  if('price' in e.target.dataset)updateLine(draftReceipt.items[Number(e.target.dataset.price)],e.target.value);
  refresh();
 };
 f.quickCanSubmit=()=>f.isConnected&&!saveButton.disabled&&valid(totals());
 f.quickSubmit=quickWriter(f,refresh);
 // A category tile starts a single purchase; the general Expense action starts a receipt.
 if(draft){
  selected=draft.selected;singleQty=draft.singleQty;auto=draft.auto;assignRest=draft.assignRest;
  manualAmount=draft.manualAmount;singleAmount=draft.singleAmount;
  draftReceipt.items=draft.items;draftReceipt.enabled=draft.mixed;
  const previousPrices=new Map(draft.prices);
  draft.items.forEach((item,i)=>{
   const raw=draft.linePrices?.[i]??previousPrices.get(item.id);
   if(raw!=null)rawPrices.set(item,raw);
  });
  account.value=draft.account;amount.value=draft.mixed?manualAmount:singleAmount;
  f.elements.date.value=draft.date;f.elements.status.value=draft.status;f.elements.title.value=draft.title;
  mode(draft.mixed);
 }else if(original){
  selected=original.category;singleAmount=original.splits?.length?'':String(original.amount);
  manualAmount=original.splits?.length?String(original.amount):'';
  mode(!!original.splits?.length);amount.value=mixed()?manualAmount:singleAmount;draw();
 }else{
  mode(!initial);
  if(initial)pick(initial);
 }
 mounted=true;remember();
 f.addEventListener('change',remember);
 sizeQuickViewport();
}
function quickDialog(heading,body){
 const dialog=document.createElement('dialog');
 dialog.className='quick qdialog';dialog.setAttribute('aria-label',heading);
 dialog.innerHTML='<header><b>'+esc(heading)+'</b><button type="button" data-dismiss>Отмена</button></header>'+
  '<div class="qdialog-body">'+body+'</div>';
 document.body.append(dialog);
 dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.showModal();sizeQuickViewport();
 return dialog;
}
function quickOther(pick,allowed=()=>true){
 const groups=parentCategories().map(c=>[c.name,allCategories().filter(x=>x.id===c.id||x.parent===c.id).map(x=>x.id)]);
 const counts=new Map();
 for(const t of state.tx)if(t.type==='expense'&&t.status==='actual'){
  for(const id of new Set(t.splits?.length?t.splits.map(x=>x.category):[t.category]))
   if(id)counts.set(id,(counts.get(id)||0)+1);
 }
 const frequent=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,7).map(([id])=>id);
 groups.unshift(['Частые',frequent],['Мои категории',state.customCategories.map(c=>c.id)]);
 if(!groups.some(([,ids])=>ids.includes(bakeryCategory.id)))groups.push(['Быстрые категории',[bakeryCategory.id]]);
 const dialog=quickDialog('Категории','<label>Поиск<input type="search" autocomplete="off"></label><div class="qchoices"></div>');
 const input=dialog.querySelector('input'),list=dialog.querySelector('.qchoices');
 function filter(){
  const q=input.value.trim().toLocaleLowerCase('ru');
  list.innerHTML=groups.map(([group,ids])=>{
   const shown=ids.filter(allowed).filter(id=>[group,quickLabel(id),cat(id).name].some(s=>s.toLocaleLowerCase('ru').includes(q)));
   return shown.length?'<h3>'+esc(group)+'</h3>'+shown.map(id=>'<button type="button" data-choice="'+esc(id)+'">'+
    quickIcon(id)+' '+esc(quickLabel(id))+'</button>').join(''):'';
  }).join('')||'<p>Категории не найдены</p>';
 }
 input.oninput=filter;filter();
 list.onclick=e=>{const b=e.target.closest('[data-choice]');if(b){dialog.close();pick(b.dataset.choice);}};
}
document.addEventListener('click',e=>{const b=e.target.closest('.quick:not(form) button');if(!b)return;if(b.hasAttribute('data-qexpand')){b.closest('.qgrid').outerHTML=quickGrid(b.getAttribute('aria-expanded')!=='true');return;}if(b.dataset.qcat)quickExpense(b.dataset.qcat);if(b.hasAttribute('data-qmore'))quickOther(quickExpense);});
const advancedHome=home;
home=()=>demoStorage.getItem('quick.view')==='advanced'?quickModeMenu('advanced')+advancedHome():quickHome();
