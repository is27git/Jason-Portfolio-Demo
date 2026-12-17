'use strict';
// Serializes the real application's saves and incoming projections. Transport can
// fail independently; SQLite snapshot + revision + outbox are committed atomically.
class MainSync {
  constructor(api,app,source){this.api=api;this.app=app;this.source=source;this.queue=Promise.resolve();this.heads=[];this.roots=[];this.engine=null;this.report='Синхронизация не подключена';this.dirty=0;}
  run(fn){const p=this.queue.then(fn);this.queue=p.catch(()=>{});return p;}
  call(action,id='',data='',cursor=0){return this.api('beta_journal',{action:'main_'+action,group:this.engine?.pair.group||'',id,data,cursor});}
  async boot(){
    this.baseline=JSON.parse(this.app.get());
    const group=await this.call('status');if(!group)return;
    const code=await this.api('beta_journal',{action:'key',group:'',id:'',data:'',cursor:0});
    const pair=await MainJournal.pair(code);if(pair.group!==group)throw Error('Код не соответствует основной базе');
    this.attach(pair);await this.engine.load();
    const checkpoint=await this.call('checkpoint');
    if(checkpoint){const c=JSON.parse(checkpoint);this.heads=c.heads;this.roots=c.roots;
      const saved=this.engine.merge(this.heads);
      if(saved.conflicts.length||MainJournal.json([...saved.map].sort())!==MainJournal.json([...MainJournal.flatten(this.baseline)].sort()))
        throw Error('SQLite и журнал версий расходятся. Данные сохранены; требуется восстановление из копии');}
    else await this.engine.save(this.baseline,[],null);
    this.report='Основная база подключена';
  }
  attach(pair){
    this.engine=new MainJournal.Engine(pair,(...args)=>this.call(...args),this.source);
    this.engine.persist=async(e,body,state,guard)=>{
      const roots=e.parents.length?this.roots:[...this.roots,e.id];
      await this.call('commit',e.id,JSON.stringify({event:body,state,heads:[e.id],roots,guard}));
      this.heads=[e.id];this.roots=roots;this.baseline=JSON.parse(JSON.stringify(state));
    };
  }
  async enable(code){return this.run(async()=>{
    if(this.engine)return;
    this.app.lock(true);
    try{
      const state=JSON.parse(this.app.get());MainJournal.validate(state);
      // Real database backup is mandatory, before enabling or publishing a root.
      this.backup=await this.call('backup');
      const stored=await this.api('beta_journal',{action:'pair',group:'',id:'',data:code,cursor:0});
      if(stored!==code)throw Error('Устройство уже связано другим кодом');
      this.attach(await MainJournal.pair(code));
      await this.call('enable','',JSON.stringify(state));
      await this.engine.save(state,[],null);
      this.report='Копия SQLite создана: '+this.backup;
    }finally{this.app.lock(false);}
  });}
  save(json,prepareGuard){
    this.dirty++;
    return this.run(async()=>{
      try{
        const state=JSON.parse(json);
        const guard=prepareGuard?await prepareGuard():undefined;
        if(this.engine)await this.engine.save(state,this.heads,this.baseline,false,guard);
        else {await this.api('sqlite_save',{stateJson:json,guard});this.baseline=state;}
      }finally{this.dirty--;}
    });
  }

  restoreSnapshot(json,expectedHeads){return this.run(async()=>{
    if(this.dirty||this.app.hasDraft()||MainJournal.json(JSON.parse(this.app.get()))!==MainJournal.json(this.baseline))
      throw Error('Сначала сохрани или закрой редактирование');
    const state=JSON.parse(json);MainJournal.validate(state);
    if(!this.engine)throw Error('Для локальной базы используй локальное восстановление');
    const view=this.engine.view();
    if(view.conflicts.length||this.rootIds().some(id=>!this.roots.includes(id)))
      throw Error('Сначала разреши конфликты и первоначальное объединение');
    if(JSON.stringify(view.ids)!==JSON.stringify(expectedHeads)||JSON.stringify(this.heads)!==JSON.stringify(expectedHeads))
      throw Error('Данные изменились. Открой восстановление заново');
    this.app.lock(true);
    try{
      this.backup=await this.call('backup');
      // Append a new revision against current heads. Never replace journal/checkpoint with old files.
      await this.engine.save(state,this.heads,this.baseline);
      this.app.set(state);this.pending=null;
      this.report='Восстановлено новой ревизией. Страховочная копия: '+this.backup;
    }finally{this.app.lock(false);}
  });}
  rootIds(){return [...this.engine.events.values()].filter(e=>!e.parents.length).map(e=>e.id).sort();}
  async tick(){return this.run(async()=>{
    if(!this.engine)return;
    const errors=await this.engine.sync();
    const view=this.engine.view(),roots=this.rootIds();
    this.pending=view;
    if(roots.some(id=>!this.roots.includes(id))){this.report='Нужно подтвердить первоначальное объединение';return;}
    if(view.conflicts.length){this.report='Есть конфликт изменений: открой Синхронизацию';return;}
    if(!view.state)return;
    if(this.dirty||this.app.hasDraft()||MainJournal.json(JSON.parse(this.app.get()))!==MainJournal.json(this.baseline)){this.report=errors.length?errors.join('\n'):'Применение изменений ждёт сохранения или закрытия формы';return;}
    if(JSON.stringify(view.ids)!==JSON.stringify(this.heads))await this.apply(view.state,view.ids,roots);
    this.report=errors.length?errors.join('\n'):'Папка проверена · '+new Date().toLocaleTimeString();
  });}
  async apply(state,heads,roots){
    this.app.lock(true);
    try{
      await this.call('commit',crypto.randomUUID(),JSON.stringify({state,heads,roots}));
      this.baseline=JSON.parse(JSON.stringify(state));this.heads=heads;this.roots=roots;
      this.app.set(state);
    }finally{this.app.lock(false);}
  }
  async resolve(expected,choices){return this.run(async()=>{
    if(this.dirty||this.app.hasDraft()||MainJournal.json(JSON.parse(this.app.get()))!==MainJournal.json(this.baseline))throw Error('Сначала сохрани или закрой редактирование');
    const v=this.engine.view();
    if(JSON.stringify(v.ids)!==JSON.stringify(expected))throw Error('Получены новые изменения. Открой предварительный просмотр заново');
    const map=new Map(v.map);
    for(const c of v.conflicts){
      const index=choices[c.key];if(!Number.isInteger(index)||!c.options[index])throw Error('Выбери вариант каждого конфликта');
      const value=c.options[index].value;if(value===undefined)map.delete(c.key);else map.set(c.key,value);
    }
    const state=MainJournal.inflate(map),roots=this.rootIds();
    this.app.lock(true);
    try{
      // Back up the current main SQLite again before accepting a merge/conflict.
      this.backup=await this.call('backup');
      const previous=this.roots;this.roots=roots;
      try{await this.engine.save(state,v.ids,null,true);}catch(e){this.roots=previous;throw e;}
      this.app.set(state);this.pending=null;this.report='Объединение сохранено. Копия: '+this.backup;
    }finally{this.app.lock(false);}
  });}
}
if(typeof module!=='undefined')module.exports=MainSync;


