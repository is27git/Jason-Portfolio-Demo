/* All scenarios and drafts live in memory, outside financial state and sync. */
let whatIfSession=null, whatIfSource=null, whatIfDraft=null, whatIfFocus=null;
const whatIfInert=[];
// One source for SVG paths AND legend samples; selection never changes line identity.
const wiLineStyles={base:{color:'#efc878',dash:'2 3',label:'жёлтая пунктирная'},job:{color:'#cbb0fa',dash:'8 4',label:'фиолетовая штриховая'},save:{color:'#9bbfff',dash:'8 3 2 3',label:'голубая штрихпунктирная'},both:{color:'#a1ead0',dash:'none',label:'мятная сплошная'}};
function wiLineSample(id){const line=wiLineStyles[id];return `<svg class="wi-line-sample" viewBox="0 0 48 12" aria-hidden="true"><line x1="2" x2="46" y1="6" y2="6" stroke="${line.color}" stroke-width="3" stroke-dasharray="${line.dash}"/></svg>`;}
function whatIfRequestExit(page){
 if(whatIfDraft)return false;
 if(!whatIfSession?.dirty)return true;
 whatIfDraft={exitTarget:page,label:'Выйти из симулятора?'};whatIfShowEditor();return false;
}
function whatIfConfirmExit(){const target=whatIfDraft?.exitTarget;if(!target)return;whatIfDiscard();go(target);}

const wi=()=>JasonWhatIf;
const wiCurrent=()=>whatIfSession.scenarios[whatIfSession.activeId];
const wiMoney=n=>n===null||n===undefined||n===''?'—':money(typeof n==='number'?n:Number(String(n).replace(/\s/g,'').replace(',','.'))).replace(/ /g,'\u00a0');
const wiSigned=n=>n===null?'—':(n>0?'+':'')+wiMoney(n);
function whatIfDiscard(){whatIfClose();whatIfSession=null;whatIfSource=null;}
function whatIfSnapshot(){
  const categories=parentCategories().map(c=>({id:c.id,name:c.name,limit:categoryLimit(c.id)}));
  const rows=forecastRows(monthEnd(UI.period)).map(t=>({
    id:t.id,type:t.type,status:t.status,date:t.date,amount:t.amount,title:t.title,
    obligationId:t.obligationId||(t.virtual?t.id.slice(3):undefined),
    allocations:allocations(t).map(a=>({category:rootId(a.category),amount:a.amount}))
  }));
  const reference=JasonWhatIf.summarizePlans(rows,UI.period,state.obligations);
  if(Object.keys(reference.coverage).some(id=>!categories.some(c=>c.id===id))){reference.canUse=false;reference.reason='В планах есть неизвестная категория. Укажите суммы вручную.';}
  return {categories,reference,period:UI.period};
}

function whatIfReset(){try{whatIfSource=whatIfSnapshot();}catch(e){whatIfSource={categories:parentCategories().map(c=>({id:c.id,name:c.name,limit:0})),reference:{items:[],total:0,canUse:false,reason:'Не удалось прочитать планы. Используйте ручной режим.'}};}whatIfSession=wi().createSession(whatIfSource.categories);}
function wiButton(action,text,cls=''){return `<button type="button" class="wi-button ${cls}" ${cls==='wi-back'?'aria-label="Назад"':''} data-wi-action="${action}">${text}</button>`;}
function wiIcon(symbol){const paths={'↗':'M5 8h14v12H5z M9 8V4h6v4','◇':'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5','◈':'M3 4h3l2 12h11l2-9H7 M9 20h.01 M18 20h.01','◎':'M17 4l3-1-1 3-7 6 M19 10a8 8 0 1 1-5-6 M15 10a4 4 0 1 1-5-2','◌':'M5 12h.01 M12 12h.01 M19 12h.01'};return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbol==='◎'?'<circle cx="12" cy="12" r="1"/>':''}<path d="${paths[symbol]||paths['◈']}"/></svg>`;}
function wiRow(key,label,value,icon){return `<button type="button" class="wi-row" data-wi-edit="${key}"><span class="wi-icon">${wiIcon(icon)}</span><span>${label}</span><strong class="wi-amount">${wiMoney(value)}</strong><span aria-hidden="true">›</span></button>`;}
function whatIfPage(){
 if(!whatIfSession)whatIfReset();
 const s=wiCurrent(),r=wi().calculate(s),screen=whatIfSession.screen;
 return `<div class="wi-page"><header class="wi-heading">${wiButton('back','‹','wi-back')}<div><h2>${screen==='categories'?'Категории расходов':screen==='chart'?'Сценарии':'Что, если?'}</h2><small>${screen==='overview'?'JASON ADVANCED':screen==='categories'?esc(wi().names[whatIfSession.activeId])+' / ДЕТАЛИ':'ВАШИ ВАРИАНТЫ БУДУЩЕГО'}</small></div></header>
 ${screen==='overview'?'<p class="wi-disclaimer">Симуляция — реальные деньги не изменяются</p>':''}
 ${screen==='categories'?whatIfCategories():screen==='chart'?whatIfChart():whatIfOverview(s,r)}
 <p id="wi-notice" role="status"></p>
 <details class="wi-secondary"><summary>Бюджет, планы и сброс</summary><p class="wi-muted">Постоянные месячные суммы, без процентов, инфляции, начального баланса и изменения долгов. Прогноз — сумма потоков, не банковский остаток.</p>${wiButton('budget','Использовать лимиты моего бюджета')}${wiButton('plans','Подставить неоплаченные планы месяца')}${wiButton('reset','↻ Сбросить этот сценарий')}${wiButton('reset-all','Сбросить все четыре')}</details><footer class="wi-footnote">Только гипотезы · до выхода из симулятора</footer></div>`;
}
function wiFlowKind(r){return !r.ready?'unknown':r.flow<0?'deficit':r.flow===0?'balanced':'surplus';}
function wiFlowLabel(r){return {unknown:'Прогноз за месяц',deficit:'Не хватает в месяц',balanced:'Баланс за месяц',surplus:'Свободные деньги за месяц'}[wiFlowKind(r)];}
function wiImportState(c){
 const limit=wi().cents(c.limit),covered=wi().cents(c.covered);
 return {full:limit!==null&&limit>0&&covered===limit,partial:covered!==null&&covered>0&&covered<limit,limit,covered};
}
function wiImportRow(c,i){
 const status=wiImportState(c);
 return '<div class="wi-import-row" data-wi-import-row="'+i+'"><div class="wi-import-row-main"><label class="wi-import-choice"><input type="checkbox" data-wi-import-toggle="'+i+'" '+(status.full?'checked':'')+' '+(!status.limit?'disabled':'')+'><span><strong>'+esc(c.name)+'</strong><small data-wi-import-status>'+ (status.full?'Уже учтено полностью':status.partial?'Учтено '+wiMoney(status.covered/100):'Не отмечено')+'</small></span></label><strong class="wi-amount" data-wi-import-limit>'+wiMoney(c.limit)+'</strong></div><details class="wi-import-edit"><summary aria-label="Изменить суммы: '+esc(c.name)+'" title="Указать часть / изменить лимит">✎</summary><label>Уже в обязательных, ₽<input inputmode="decimal" type="text" autocomplete="off" data-wi-import-index="'+i+'" data-wi-import-field="covered" value="'+esc(c.covered)+'"></label><label>Лимит, ₽<input inputmode="decimal" type="text" autocomplete="off" data-wi-import-index="'+i+'" data-wi-import-field="limit" value="'+esc(c.limit)+'"></label></details></div>';
}
function wiImportRefreshRows(){
 for(const row of document.querySelectorAll('#wi-editor [data-wi-import-row]')){
  const c=whatIfDraft.candidate.categories[Number(row.dataset.wiImportRow)],toggle=row.querySelector('[data-wi-import-toggle]'),status=row.querySelector('[data-wi-import-status]');
  try{
   const x=wiImportState(c);toggle.checked=x.full;toggle.indeterminate=x.partial;toggle.disabled=!x.limit;
   status.textContent=x.full?'Уже учтено полностью':x.partial?'Учтено '+wiMoney(x.covered/100):x.covered===0?'Не отмечено':'Проверьте сумму';
   row.querySelector('[data-wi-import-limit]').textContent=wiMoney(c.limit);
  }catch{toggle.checked=false;toggle.indeterminate=false;toggle.disabled=true;status.textContent='Проверьте сумму';}
  for(const field of row.querySelectorAll('[data-wi-import-field]'))if(document.activeElement!==field&&field.value!==String(c[field.dataset.wiImportField]))field.value=c[field.dataset.wiImportField];
 }
}
function wiImportChanged(){
 whatIfDraft.reviewed=false;document.getElementById('wi-import-reviewed').checked=false;
 wiImportRefreshRows();whatIfDraftPreview();
}
function whatIfOverview(s,r){return `<section class="wi-hero wi-flow-${wiFlowKind(r)}"><small>${wiFlowLabel(r)}</small><div class="wi-flow" style="--wi-flow-ch:${Math.max(4,wiSigned(r.flow).length*.62)};--wi-flow-size:${Math.min(2.65,26/Math.max(1,wiSigned(r.flow).length))}em">${wiSigned(r.flow)}</div><p>${!r.ready?'Укажите зарплату и обязательные расходы':r.flow<0?'Расходы выше дохода':r.flow===0?'Доходы покрывают расходы':'Можно откладывать'}</p>${wiButton('chart',esc(wi().names[whatIfSession.activeId])+(whatIfSession.activeId==='base'?' · Условная база':''),'wi-scenario-chip')}</section>
 <div class="wi-horizons" style="--wi-card-min:${Math.max(6,...[3,6,12].map(n=>wiMoney(r.months[n-1].cumulative).length*.56+1.4))}em">${[3,6,12].map(n=>`<div><small>${n} мес.</small><strong class="wi-amount">${wiMoney(r.months[n-1].cumulative)}</strong></div>`).join('')}</div>
 <h3>Мой сценарий</h3><div class="wi-panel">${wiRow('income','Доход',r.income,'↗')}${wiRow('mandatory','Обязательные',r.mandatory,'◇')}${wiRow('quickTotal','Остальные расходы',r.variable,'◈')}</div>
 <div class="wi-links">${wiButton('categories','▦ Категории')}${wiButton('chart','⌁ Сценарии')}</div>
 <section class="wi-panel wi-goal">${wiRow('goal','Откладывать в месяц',s.goal,'◎')}<p class="wi-muted">${r.requiredIncome===null?'Задайте цель накопления':'Для цели нужна зарплата от'} <strong class="wi-amount">${r.requiredIncome===null?'':wiMoney(r.requiredIncome)}</strong></p>${r.goalReached===null?'':`<p class="wi-muted">${r.goalReached?'Цель достижима в рамках модели':'Для цели нужно увеличить доход или снизить расходы'}</p>`}</section>
 <details class="wi-secondary"><summary>Как считаем и что берём из Jason</summary><p>Зарплата за полный месяц включает аванс. Кредит, резерв и перевод не являются зарплатой. Доход не угадываем по истории.</p><p>Обязательные: полная месячная сумма, а не только неоплаченный остаток. Быстрые расходы указываются сверх обязательных. В детализации пересечения вычитаются один раз.</p><p>Известные неоплаченные планы: ${wiMoney(whatIfSource.reference.total)}. ${esc(whatIfSource.reference.reason)}</p>${whatIfSource.reference.items.map(i=>`<p>${esc(i.title||'Платёж')} · ${esc(i.date)} · ${wiMoney(i.amount)}</p>`).join('')}<p>Снимок на момент открытия. Оплаченные периоды и закрытые обязательства исключены. Это не полный месячный бюджет.</p>${wiButton('plans','Подставить неоплаченные планы месяца')}</details>`;}
function whatIfCategories(){const s=wiCurrent(),r=wi().calculate(s);return `<section class="wi-category-hero"><small>Остальные расходы</small><strong class="wi-amount">${wiMoney(r.variable)}</strong><p>${s.categories.filter(c=>c.limit>0).length} категории · сверх обязательных</p></section>${s.mode==='quick'?`<section class="wi-panel">${wiButton('detail','Распределить текущую сумму')}${s.detailSnapshot?wiButton('restore','Восстановить сохранённую детализацию'):''}</section>`:`<div class="wi-panel wi-category-list"><div id="wi-category-rows">${whatIfCategoryRows()}</div></div><section class="wi-panel wi-unallocated">${wiRow('unallocated','Не распределено',s.unallocated,'◌')}</section><div class="wi-category-tools">${wiButton('show-zero',whatIfSession.showZero?'Скрыть нулевые':'Показать нулевые категории')}</div>${whatIfSession.showZero?`<label class="wi-muted" for="wi-category-search">Найти категорию</label><input id="wi-category-search" type="search" value="${esc(whatIfSession.query||'')}" autocomplete="off">`:''}<details class="wi-panel wi-overlaps"><summary>Пересечения с обязательными <small>Учтено один раз · ${wiMoney(r.covered)}</small></summary><p class="wi-muted">Полный лимит минус часть в обязательных. Пересечения не могут превышать лимит или обязательную сумму.</p>${s.categories.map((c,i)=>`<button class="wi-coverage" type="button" data-wi-edit="covered-${i}">${esc(c.name)}: <span class="wi-amount">${wiMoney(c.covered)}</span> ›</button>`).join('')}</details>`}<details class="wi-secondary"><summary>Бюджет и правила распределения</summary>${wiButton('budget','Использовать лимиты моего бюджета')}<p class="wi-muted">Повышение лимита сначала использует «Не распределено». Снижение уменьшает расходы. Пересечения не могут превышать лимит или обязательную сумму.</p></details>${wiButton('back','Готово','wi-primary wi-done')}`;}
function whatIfCategoryRows(){return wiCurrent().categories.map((c,i)=>({c,i})).filter(({c})=>(whatIfSession.showZero||c.limit>0||c.covered>0)&&c.name.toLocaleLowerCase('ru').includes((whatIfSession.query||'').toLocaleLowerCase('ru'))).map(({c,i})=>`<div>${wiRow('limit-'+i,esc(c.name),c.limit-c.covered,['◈','↗','◇','◎'][i%4])}${c.covered?`<small class="wi-category-caption">Лимит ${wiMoney(c.limit)} · включено ${wiMoney(c.covered)}</small>`:''}</div>`).join('');}
function whatIfChart(){
 const entries=wi().series(whatIfSession),ready=entries.filter(e=>e.result?.ready&&(e.id==='base'||!whatIfSession.hidden?.[e.id])),month=whatIfSession.month||6,active=entries.find(e=>e.id===whatIfSession.activeId),base=entries[0];
 const vals=[0,...ready.map(e=>e.result.months[11].cumulative)],min=Math.min(...vals),max=Math.max(...vals),span=max-min||1;
 const x=n=>24+n/12*272,y=v=>188-(v-min)/span*160;
 return `<nav class="wi-tabs" aria-label="Сценарий">${Object.entries(wi().names).map(([id,name])=>`<button type="button" data-wi-select="${id}" aria-pressed="${whatIfSession.activeId===id}">${name}<small>${id==='base'?'Условная база':id===whatIfSession.activeId?'Выбран':id==='save'?'Меньше расходов':id==='both'?'Снимок сочетания':'Другой доход'}</small></button>`).join('')}</nav><p class="wi-muted">База — гипотеза, не банковский баланс</p><h3>Прогноз накоплений</h3><p class="wi-muted">Сумма гипотетических потоков от нуля, не остаток на счёте.</p><section class="wi-panel wi-chart-panel"> <div id="wi-chart-tooltip" role="status"><small>${esc(active.name)} · ${month} мес.</small><p class="wi-amount">${wiSigned(active.result?.ready?active.result.months[month-1].cumulative:null)}</p></div><svg class="wi-chart" viewBox="0 0 320 220" role="img" aria-label="Сравнение накоплений от нуля за 12 месяцев"><line x1="24" x2="296" y1="${y(0)}" y2="${y(0)}" stroke="#77758f"/>${ready.map(e=>`<path data-wi-line="${e.id}" d="M24 ${y(0)} L296 ${y(e.result.months[11].cumulative)}" fill="none" stroke="${wiLineStyles[e.id].color}" stroke-width="${e.id===active.id?3:1.5}" stroke-dasharray="${wiLineStyles[e.id].dash}"/>${e.id===active.id?`<path d="M24 ${y(0)} L296 ${y(e.result.months[11].cumulative)} L296 ${y(0)} Z" fill="${wiLineStyles[e.id].color}" opacity=".09"/><circle cx="${x(month)}" cy="${y(e.result.months[month-1].cumulative)}" r="5" fill="${wiLineStyles[e.id].color}"/>`:''}`).join('')}<text x="24" y="16">${esc(wiSigned(max))}</text><text x="24" y="${min<0?200:188}">${esc(wiSigned(min))}</text><text x="24" y="211">0</text><text x="150" y="211">6</text><text x="280" y="211">12 мес.</text></svg>
 <label id="wi-month-label" for="wi-month">Месяц ${month}</label><input id="wi-month" type="range" min="1" max="12" value="${month}" data-wi-month>
</section>
 <div class="wi-panel" id="wi-legend">${entries.map(e=>`<p data-wi-legend="${e.id}" class="${e.id===active.id?'wi-selected-line':''}">${e.id!=='base'?`<label><input type="checkbox" data-wi-series="${e.id}" ${whatIfSession.hidden?.[e.id]?'':'checked'} aria-label="Показать ${esc(e.name)}"></label>`:'<span class="wi-legend-placeholder" aria-hidden="true"></span>'}<button type="button" class="wi-legend-select" data-wi-select="${e.id}" aria-pressed="${e.id===active.id}" aria-label="${esc(e.name)} — ${wiLineStyles[e.id].label}">${wiLineSample(e.id)}<span>${esc(e.name)}</span><small class="wi-legend-state" aria-hidden="true">✓ Выбран</small></button> <strong class="wi-amount">${wiSigned(e.result?.ready?e.result.months[month-1].cumulative:null)}</strong>${e.result?.ready&&base.result?.ready?`<small class="wi-muted">Δ к условной базе: ${wiSigned((e.result.flow-base.result.flow)*month)}</small>`:`<small class="wi-muted">${e.result?.ready?'Нет данных базы':'Заполните сценарий для сравнения'}</small>`}</p>`).join('')}</div>${wiButton('combine','Объединить работу и экономию','wi-combine')}<details class="wi-secondary"><summary>Как устроено сравнение</summary><p class="wi-muted">Прямые линии: одинаковый поток каждый месяц. Объединение создаёт независимую копию: зарплата из «Новая работа», весь блок расходов из «Экономия».</p></details>`;
}
function whatIfPreview(candidate,label,source=null){whatIfDraft={candidate,label,source,reviewed:false};whatIfShowEditor();}
function whatIfInform(label,message){whatIfDraft={label,message};whatIfShowEditor();}
function whatIfEdit(key){
 const s=wiCurrent(),m=/^(limit|covered)-(\d+)$/.exec(key);
 const labels={income:'Зарплата на руки',mandatory:'Обязательные платежи',quickTotal:'Расходы сверх обязательных',goal:'Цель накопления',unallocated:'Не распределено'};
 whatIfDraft={key,label:m?(m[1]==='covered'?'Уже в обязательных · ':'')+s.categories[+m[2]].name:labels[key],raw:m?s.categories[+m[2]][m[1]]:key==='quickTotal'?wi().calculate(s).variable:s[key]??''};whatIfShowEditor();
}
function whatIfCandidate(){
 if(whatIfDraft.candidate)return whatIfDraft.candidate;
 const {key,raw}=whatIfDraft,s=wiCurrent(),m=/^(limit|covered)-(\d+)$/.exec(key);
 if(m)return wi().editCategory(s,s.categories[+m[2]].id,m[1],raw===''?0:raw);
 if(key==='quickTotal')return wi().setTotal(s,raw===''?0:raw);
 const next=wi().clone(s);next[key]=['income','mandatory','goal'].includes(key)?raw:(raw===''?0:raw);wi().calculate(next);return next;
}
function whatIfImportInfo(){
 const source=whatIfDraft.source;if(!source)return '';
 const budget=source==='budget',ref=whatIfSource.reference,c=whatIfDraft.candidate;
 const sourceTotal=budget?whatIfSource.categories.reduce((n,x)=>n+wi().cents(x.limit),0)/100:ref.total;
 const rows=c.categories.map((category,i)=>({category,i})),nonzero=rows.filter(({category:x})=>Number(x.limit)!==0||Number(x.covered)!==0),zero=rows.filter(({category:x})=>Number(x.limit)===0&&Number(x.covered)===0);
 const list=nonzero.map(({category,i})=>wiImportRow(category,i)).join('')+(zero.length?'<details class="wi-import-zero"><summary>Нулевые категории ('+zero.length+')</summary>'+zero.map(({category,i})=>wiImportRow(category,i)).join('')+'</details>':'');
 const advanced='<details class="wi-import-overlaps"><summary>Дополнительные настройки сумм</summary><label>Обязательные, ₽<input inputmode="decimal" data-wi-import-field="mandatory" value="'+esc(c.mandatory??'')+'"></label><label>Не распределено, ₽<input inputmode="decimal" data-wi-import-field="unallocated" value="'+esc(c.unallocated)+'"></label>'+(budget?'':list)+'</details>';
 return '<p class="wi-muted">'+(budget?'Лимиты бюджета — планируемые пределы, не фактические траты. Они заменят расходы выбранного сценария.':'Найдены неоплаченные планы; они не гарантируют полноту обязательств. Полная месячная сумма может быть больше.')+'</p><div class="wi-import-source"><small>Снимок Jason · '+esc(whatIfSource.period||'выбранный месяц')+'</small><p>'+(budget?'Лимиты бюджета':'Неоплаченные планы')+': <strong class="wi-amount">'+wiMoney(sourceTotal)+'</strong></p>'+(budget?'':ref.items.map(i=>'<div class="wi-plan-row"><span>'+esc(i.title||'Платёж')+'<small>'+esc(i.date)+'</small></span><strong class="wi-amount">'+wiMoney(i.amount)+'</strong></div>').join(''))+'</div>'+(budget?'<h4>Что уже входит в обязательные расходы?</h4><p class="wi-muted">Отметьте категории, чтобы не считать их дважды. Для части суммы нажмите карандаш ✎. Ноль не означает, что проверка выполнена.</p>'+list:'<p class="wi-muted">Найденные распределения уже включены в обязательные один раз. Проверьте полноту и остальные расходы.</p>')+advanced+'<label class="wi-review-check"><input type="checkbox" id="wi-import-reviewed">Я проверил, какие расходы уже учтены, и полноту суммы</label><p class="wi-muted">Реальные бюджет и платежи не изменяются.</p>';
}
function whatIfShowEditor(){
 whatIfFocus=document.activeElement;document.getElementById('wi-editor')?.remove();
 const host=document.createElement('div');host.id='wi-editor';host.className='wi-overlay';
 const exit=!!whatIfDraft.exitTarget,notice=!!whatIfDraft.message;
 host.innerHTML=`<section class="wi-sheet" role="dialog" aria-modal="true" aria-labelledby="wi-editor-title"><div class="wi-handle"></div><h3 id="wi-editor-title">${esc(whatIfDraft.label)}</h3><div class="wi-sheet-content">${notice?`<p role="status">${esc(whatIfDraft.message)}</p>`:exit?'<p>Временные сценарии будут удалены. Реальные финансовые данные не изменятся.</p>':`${whatIfDraft.key?`<label for="wi-value">Сумма, ₽</label><input id="wi-value" inputmode="decimal" type="text" autocomplete="off" enterkeyhint="done" value="${esc(whatIfDraft.raw)}">${wiButton('select-all','Выделить всё')}${wiButton('clear','Очистить')}<p class="wi-muted">Изменения ещё не применены. Рубли и копейки. Пустое обязательное поле — не задано; пустой лимит — 0.</p>${['income','goal','quickTotal'].includes(whatIfDraft.key)?`<input type="range" min="0" max="${Math.max(150000,Number(whatIfDraft.raw)||0)}" step="500" value="${Number(whatIfDraft.raw)||0}" data-wi-slider aria-label="Сумма — ползунок">`:''}`:''}<div id="wi-preview" aria-live="polite"></div>${whatIfImportInfo()}`}</div>${whatIfDraft.source?'<div id="wi-import-footer" class="wi-import-footer" aria-live="polite"></div>':''}<div class="wi-editor-actions">${wiButton('cancel',notice?'Понятно':exit?'Остаться':'Отмена')}${notice?'':wiButton(exit?'exit-confirm':'apply',exit?'Выйти и удалить':'Применить','wi-primary')}</div></section>`;
 for(const el of document.body.children||[]){if(el.tagName!=='SCRIPT'){whatIfInert.push([el,el.inert]);el.inert=true;}}document.body.append(host);whatIfViewport();if(!exit&&!notice){if(whatIfDraft.source)wiImportRefreshRows();whatIfDraftPreview();}document.getElementById('wi-value')?.focus();document.getElementById('wi-value')?.select();if(!whatIfDraft.key)host.querySelector('[data-wi-action=cancel]').focus();
}
function whatIfDraftPreview(){
 const preview=document.getElementById('wi-preview'),apply=document.querySelector('#wi-editor [data-wi-action=apply]');
 try{
 const r=wi().calculate(whatIfCandidate()),before=wi().calculate(wiCurrent());
 const footer=document.getElementById('wi-import-footer');if(footer)footer.textContent='После: '+wiFlowLabel(r)+' · '+wiSigned(r.flow);
 const rows=[['Обязательные',before.mandatory,r.mandatory],['Остальные расходы',before.variable,r.variable],['Поток за месяц',before.flow,r.flow]];
 preview.innerHTML=`<div class="wi-comparison">${whatIfDraft.source==='budget'?`<p>Лимиты в сценарии: <strong>${wiMoney(whatIfDraft.candidate.categories.reduce((n,c)=>n+wi().cents(c.limit),0)/100)}</strong></p><p>Уже в обязательных: <strong>${wiMoney(r.covered)}</strong></p>`:''}<div>Сейчас → После применения</div>${rows.map(([label,a,b])=>`<p><span>${label}</span><strong><span class="wi-amount">${wiMoney(a)}</span> → <span class="wi-amount">${wiMoney(b)}</span></strong></p>`).join('')}<p>Изменение потока: <strong class="wi-amount">${before.flow===null||r.flow===null?'— (сначала задайте доход и обязательные)':wiSigned(Math.round((r.flow-before.flow)*100)/100)}</strong></p></div>`;
 if(apply)apply.disabled=!!whatIfDraft.source&&!whatIfDraft.reviewed;
 }catch(e){preview.textContent=e.message;const footer=document.getElementById('wi-import-footer');if(footer)footer.textContent='Проверьте суммы';if(apply)apply.disabled=true;}
}
function whatIfClose(){whatIfDraft=null;document.getElementById('wi-editor')?.remove();for(const [el,value] of whatIfInert.splice(0))el.inert=value;whatIfFocus?.focus?.();whatIfFocus=null;}
function whatIfApply(){if(whatIfDraft.source&&!whatIfDraft.reviewed)throw Error('Сначала проверьте суммы и пересечения');const candidate=whatIfCandidate();const session=whatIfDraft.targetId?wi().select(whatIfSession,whatIfDraft.targetId):whatIfSession;whatIfSession=wi().commit(session,candidate);whatIfClose();render();}
function whatIfBack(){if(whatIfDraft){whatIfClose();return true;}if(whatIfSession?.screen!=='overview'){whatIfSession.screen='overview';render();return true;}go('home');return true;}
function whatIfRefreshChart(){const template=document.createElement('template');template.innerHTML=whatIfChart();for(const selector of ['.wi-chart','#wi-chart-tooltip'])document.querySelector(selector)?.replaceWith(template.content.querySelector(selector));document.getElementById('wi-month-label').textContent='Месяц '+(whatIfSession.month||6);const old=document.getElementById('wi-legend');if(!old.contains(document.activeElement))old.replaceWith(template.content.querySelector('#wi-legend'));}
function whatIfViewport(){
 const el=document.getElementById('wi-editor');if(!el)return;
 const v=window.visualViewport;
 // In the ordinary full viewport, use responsive CSS. An explicit pixel height
 // can survive setViewportSize/orientation changes until visualViewport.resize fires.
 if(!v||(Math.abs(v.height-window.innerHeight)<=1&&Math.abs(v.offsetTop)<=1)){
  el.style.removeProperty('height');el.style.removeProperty('top');return;
 }
 // The virtual keyboard reduces visualViewport but not always the layout viewport.
 el.style.height=Math.max(0,Math.min(v.height,window.innerHeight))+'px';
 el.style.top=Math.max(0,v.offsetTop)+'px';
}
window.addEventListener('resize',whatIfViewport);
window.visualViewport?.addEventListener('resize',whatIfViewport);window.visualViewport?.addEventListener('scroll',whatIfViewport);
document.addEventListener('input',event=>{
 const el=event.target;
 if(el.id==='wi-category-search'){whatIfSession.query=el.value;document.getElementById('wi-category-rows').innerHTML=whatIfCategoryRows();return;}
 if(el.dataset?.wiSeries){whatIfSession.hidden||={};whatIfSession.hidden[el.dataset.wiSeries]=!el.checked;whatIfRefreshChart();return;}
 if(el.hasAttribute?.('data-wi-month')){whatIfSession.month=Number(el.value);whatIfRefreshChart();return;}
 if(!whatIfDraft||whatIfDraft.exitTarget||whatIfDraft.message)return;
 if(el.id==='wi-import-reviewed'){whatIfDraft.reviewed=el.checked;whatIfDraftPreview();return;}
 if(el.dataset?.wiImportToggle!==undefined){const c=whatIfDraft.candidate.categories[Number(el.dataset.wiImportToggle)];c.covered=el.checked?c.limit:0;wiImportChanged();return;}
 if(el.dataset?.wiImportField){const {wiImportField:field,wiImportIndex:index}=el.dataset;const target=index===undefined?whatIfDraft.candidate:whatIfDraft.candidate.categories[Number(index)];target[field]=el.value;wiImportChanged();return;}
 if(el.id==='wi-value'){whatIfDraft.raw=el.value;whatIfDraftPreview();}
 if(el.hasAttribute?.('data-wi-slider')){whatIfDraft.raw=el.value;document.getElementById('wi-value').value=el.value;whatIfDraftPreview();}
});
document.addEventListener('click',event=>{
 const el=event.target.closest('[data-wi-action],[data-wi-edit],[data-wi-select]');if(!el||!whatIfSession)return;
 try{
 if(el.dataset.wiEdit){whatIfEdit(el.dataset.wiEdit);return;}
 if(el.dataset.wiSelect){whatIfSession=wi().select(whatIfSession,el.dataset.wiSelect);render();return;}
 const a=el.dataset.wiAction,s=wiCurrent();
 if(a==='select-all'){document.getElementById('wi-value').focus();document.getElementById('wi-value').select();return;}if(a==='clear'){whatIfDraft.raw='';document.getElementById('wi-value').value='';document.getElementById('wi-value').focus();whatIfDraftPreview();return;}
 if(a==='show-zero')whatIfSession.showZero=!whatIfSession.showZero;
 if(a==='exit-confirm'){whatIfConfirmExit();return;}if(a==='cancel'){whatIfClose();return;}if(a==='apply'){whatIfApply();return;}if(a==='back'){whatIfBack();return;}
 if(a==='reset')whatIfSession=wi().reset(whatIfSession);
 if(a==='reset-all'&&confirm('Удалить все четыре временных сценария?'))whatIfSession=wi().reset(whatIfSession,true);
 if(a==='categories'||a==='chart')whatIfSession.screen=a;
 if(a==='detail'||a==='restore'){whatIfPreview(wi().detail(s,a==='restore'),'Перейти к детализации');return;}
 if(a==='budget'){let c=wi().detail(s,!!s.detailSnapshot);c=wi().copyBudget(c,whatIfSource.categories);c.unallocated=0;whatIfPreview(c,'Использовать лимиты моего бюджета','budget');return;}
 if(a==='plans'){let c;try{c=wi().usePlans(wi().detail(s),whatIfSource.reference);}catch(e){whatIfInform('Планы не подставлены',e.message);return;}
 // Quick expenses are already NET of mandatory; keep them as unallocated.
 // Only the explicit allocation of known plans is added to gross category limits.
 if(s.mode==='quick')c.categories=c.categories.map(x=>({...x,limit:x.covered}));
 whatIfPreview(c,'Подставить неоплаченные планы месяца','plans');return;}

 if(a==='combine'){const merged=wi().combine(whatIfSession);whatIfPreview(merged.scenarios.both,'Объединить: зарплата '+wiMoney(merged.scenarios.both.income)+' из работы; обязательные '+wiMoney(merged.scenarios.both.mandatory)+' и расходы из экономии. Цель «Всё вместе» сохраняется');whatIfDraft.targetId='both';return;}
 render();
 }catch(e){const node=document.getElementById(whatIfDraft?'wi-preview':'wi-notice');node.textContent=e.message;}
});
document.addEventListener('keydown',event=>{if(!whatIfDraft)return;if(event.key==='Tab'){const nodes=[...document.getElementById('wi-editor').querySelectorAll('button,input,summary')].filter(n=>!n.disabled&&n.getClientRects().length),first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();whatIfClose();}if(event.key==='Enter'&&!event.isComposing&&event.target.id==='wi-value'){event.preventDefault();try{whatIfApply();}catch(e){document.getElementById('wi-preview').textContent=e.message;}}},true);

