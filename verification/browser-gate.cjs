const {chromium}=require(process.env.FT_PLAYWRIGHT||'playwright');
const assert=require('node:assert/strict');
const http=require('node:http'), fs=require('node:fs'),path=require('node:path');
const dir=path.dirname(__dirname);
const base='/Jason-Portfolio-Demo/';
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://localhost').pathname;
 if(!p.startsWith(base)){res.writeHead(404);res.end();return}
 p=path.join(dir,p.slice(base.length)||'index.html');
 if(!p.startsWith(dir+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webmanifest':'application/manifest+json'})[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+base;
 const browser=await chromium.launch({...(process.env.FT_CHROMIUM?{executablePath:process.env.FT_CHROMIUM}:{}),headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 const page=await context.newPage(); const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url())});
 await page.addInitScript(()=>{if(!localStorage.getItem('financetracker-v04'))localStorage.setItem('financetracker-v04','PRODUCTION-SENTINEL');});
 await page.goto(url);const frame=page.frames().find(f=>f.url().includes('app.html'));await frame.waitForFunction(()=>window.financeReady&&document.body.dataset.storageMode==='ready');
 console.log('Landing loaded',await frame.evaluate(()=>({page:UI.page,tx:state.tx.length,balance:state.accounts.map(a=>[a.id,balanceAt(a.id)]),spending:spending(),budget:getBudget(),view:demoStorage.getItem('quick.view'),keys:Object.keys(localStorage)})));
 
 await page.goto(url+'app.html');await page.waitForFunction(()=>document.body.dataset.storageMode==='ready');
 const snapshot=await page.evaluate(()=>({count:state.tx.length,all:state.accounts.reduce((a,b)=>a+balanceAt(b.id),0),spend:spending(),budget:getBudget(),native:nativeInvoke,isolated:isolatedTest,keys:Object.keys(localStorage),actual:localStorage.getItem('financetracker-v04')}));
 assert.equal(snapshot.count,6);assert.equal(snapshot.all,87300);assert.equal(snapshot.spend,21700);assert.equal(snapshot.budget,35000);assert.equal(snapshot.native,null);assert.equal(snapshot.isolated,true);assert.equal(snapshot.actual,'PRODUCTION-SENTINEL');assert(snapshot.keys.filter(k=>k!=='financetracker-v04').every(k=>k.startsWith('jason-portfolio-demo:v1:')));
 console.log('PASS synthetic scenario, totals and namespace');
 assert.equal(await page.locator('[data-page="import"]').count(),0);
 assert.match(await page.evaluate(async()=>{try{await restoreBackupText('{}')}catch(e){return e.message}}),/отключён/);
 console.log('PASS restore disabled');
 
 console.log('Main body text:',(await page.locator('#page-content').innerText()).slice(0,1200));
 console.log('Buttons:',await page.locator('#page-content button').evaluateAll(bs=>bs.slice(0,40).map(b=>[b.textContent.trim().slice(0,30),b.dataset.action,b.dataset.page])));
 await page.locator('.qmode').selectOption('quick');
 await page.waitForSelector('.quick');console.log('PASS Quick displayed');
 await page.locator('.qmode').selectOption('advanced');await page.locator('[data-page=whatif]').first().click();await page.waitForSelector('body[data-j019="true"]');
 assert.equal(await page.evaluate(()=>JSON.stringify(state.tx)),await page.evaluate(()=>JSON.stringify(JSON.parse(demoStorage.getItem(KEY)).tx)));
 console.log('PASS What-if displayed, persisted records unchanged');
 await page.evaluate(()=>{go('home');state.tx[0].title='Synthetic modified';save()});await page.reload();await page.waitForFunction(()=>document.body.dataset.storageMode==='ready');assert.equal(await page.evaluate(()=>state.tx[0].title),'Synthetic modified');
 await page.locator('#more-button').click();page.once('dialog',d=>d.accept());await page.locator('[data-action="reset-demo"]').click();await page.waitForFunction(()=>document.body.dataset.storageMode==='ready'&&state.tx[0].title==='Пример зарплаты');assert.equal(await page.evaluate(()=>localStorage.getItem('financetracker-v04')),'PRODUCTION-SENTINEL');
 console.log('PASS persistence and scoped reset');
 await page.evaluate(()=>navigator.serviceWorker.ready);await page.waitForFunction(()=>navigator.serviceWorker.controller);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>document.body.dataset.storageMode==='ready');assert.equal(await page.evaluate(()=>state.tx.length),6);await context.setOffline(false);
 console.log('PASS offline PWA restart');
 await page.setViewportSize({width:390,height:844});await page.goto(url);await page.waitForSelector('iframe');await page.waitForTimeout(500);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));console.log('PASS mobile landing width');
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log('PASS no script errors or external requests');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
