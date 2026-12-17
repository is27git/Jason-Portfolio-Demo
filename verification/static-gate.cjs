const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.dirname(__dirname),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const app=read('app.html'),landing=read('index.html');
const js=fs.readdirSync(root).filter(n=>n.endsWith('.js'));
const readBetween=(a,b)=>{let i=app.indexOf(a),j=app.indexOf(b,i);assert(i>=0&&j>i);return app.slice(i,j)};
for(const m of app.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
for(const n of js)new vm.Script(read(n),{filename:n});
console.log('PASS syntax of inline scripts and '+js.length+' JavaScript files');
class LocalStorage{constructor(){this.map=new Map()}get length(){return this.map.size}key(i){return [...this.map.keys()][i]}getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,String(v))}removeItem(k){this.map.delete(k)}}
const store=new LocalStorage();store.setItem('financetracker-v04','PRODUCTION-SENTINEL');store.setItem('jason-portfolio-demo:v1:/other/:x','OTHER-DEMO');
const sandbox={location:{pathname:'/Jason-Portfolio-Demo/app.html'},window:{localStorage:store},console};
vm.createContext(sandbox);vm.runInContext(read('demo-storage.js'),sandbox);
vm.runInContext("demoStorage.setItem('financetracker-v04','demo'); demoStorage.setItem('quick.pins','[]');",sandbox);
assert.equal(store.getItem('financetracker-v04'),'PRODUCTION-SENTINEL');
vm.runInContext('demoStorage.reset()',sandbox);
assert.deepEqual([...store.map], [['financetracker-v04','PRODUCTION-SENTINEL'],['jason-portfolio-demo:v1:/other/:x','OTHER-DEMO']]);
console.log('PASS isolated namespace, existing data and reset');
const seed=readBetween('const now=new Date();','let state;');
const timeMath=app.match(/^const monthOf=.*$/m)[0];
const accounts=readBetween('const balanceAt=','const scheduledObligations=');
const budget=readBetween('const spending=','const categoryLimitValue=');
const tx=app.match(/^const txInPeriod=.*$/m)[0];
const round=app.match(/^const round=.*$/m)[0],cat=app.match(/^const cat=.*$/m)[0],acc=app.match(/^const acc=.*$/m)[0];
// Test the unmodified calculation paths for a scenario with no personal-debt records.
const calc=vm.runInNewContext(seed+'\nlet state=initialState();const PersonalDebt={allocation:()=>null};\n'+[round,cat,acc,timeMath,tx,accounts,budget].join('\n')+"\nJSON.stringify({count:state.tx.length,all:totalBalance(),spend:spending(),budget:getBudget(),income:incomes(),balances:state.accounts.map(a=>[a.id,balanceAt(a.id)]),roots:Object.values(state.budgetMonths[UI.period].limits).reduce((a,b)=>a+b,0),future:state.tx.some(t=>t.date>TODAY)})");
const actual=JSON.parse(calc);assert.deepEqual(actual,{count:6,all:87300,spend:21700,budget:35000,income:65000,balances:[['main',69800],['cash',500],['savings',17000]],roots:35000,future:false});
console.log('PASS scenario arithmetic: 6 transactions, income 65000, expense 21700, balance 87300, budget 35000');
assert.match(app,/const nativeInvoke=null;/);assert.match(app,/const isolatedTest=true;/);assert.match(app,/if\(isolatedTest\)throw Error\('Импорт JSON отключён/);assert(!app.includes('data-page="import"'));assert.match(app,/format:'Jason-Portfolio-Demo-v1'/);
const combined=[app,...js.filter(n=>n!=='demo-storage.js').map(read)].join('\n');
assert(!/\blocalStorage\b|window\.FinanceTrackerNative|__TAURI__|Т[-‑– ]банк|Новиком|Тинькофф|Русский стиль|\btbank\b|\bnovikom\b/.test(combined));
console.log('PASS no unscoped storage, native bridge, import/restore UI or known personal markers');
const sw=read('sw.js'),cache=JSON.parse(sw.match(/const ASSETS=(\[[^\n]*\]);/)[1]);
for(const rel of cache)assert(fs.existsSync(path.join(root,rel==='./'?'index.html':rel)),rel);
for(const source of [landing,app])for(const m of source.matchAll(/(?:src|href)="([^"]+)"/g)){if(/^(https?:|#|\$|data:|blob:)/.test(m[1])||m[1].includes('${'))continue;if(/\.(js|css|html|png|webmanifest)$/.test(m[1]))assert(fs.existsSync(path.join(root,m[1])),m[1])}
assert.match(sw,/key\.startsWith\(PREFIX\)/);assert.match(sw,/!u\.href\.startsWith\(self\.registration\.scope\)/);
const manifest=JSON.parse(read('manifest.webmanifest'));assert.equal(manifest.scope,'./');assert.equal(manifest.start_url,'./app.html');
console.log('PASS PWA cache inventory, scope, manifest and linked local assets (static)');
console.log('STATIC GATE: PASS; browser/PWA runtime NOT RUN (Chromium executable unavailable).');
