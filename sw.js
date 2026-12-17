const PREFIX='jason-portfolio-demo:'+self.registration.scope+':';
const CACHE=PREFIX+'portfolio-landing-2';
const ASSETS=["./", "./app.html", "./demo-storage.js", "./expense-budget.js", "./expense-journal.js", "./icons/192.png", "./icons/512.png", "./index.html", "./landing.js", "./main-journal.js", "./main-sync-ui.js", "./main-sync.js", "./manifest.webmanifest", "./quick.css", "./quick.js", "./style.css", "./what-if-ui.js", "./what-if.css", "./what-if.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(e.request,{ignoreSearch:true});if(cached)return cached;return fetch(e.request);})());
});
