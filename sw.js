const PREFIX='jason-portfolio-demo:'+self.registration.scope+':';
const CACHE=PREFIX+'portfolio-video-6';
const ASSETS=["./", "./app.html", "./demo-storage.js", "./expense-budget.js", "./expense-journal.js", "./icons/192.png", "./icons/512.png", "./index.html", "./landing.js", "./main-journal.js", "./main-sync-ui.js", "./main-sync.js", "./manifest.webmanifest", "./quick.css", "./quick.js", "./style.css", "./what-if-ui.js", "./what-if.css", "./what-if.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope)||e.request.headers.has('Range')||u.pathname.endsWith('.mp4'))return;
 const scope=new URL(self.registration.scope);
 if([scope.pathname,scope.pathname+'index.html',scope.pathname+'style.css'].includes(u.pathname)){
  e.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(e.request,{cache:'no-cache'});if(response.ok){await cache.put(e.request,response.clone());return response;}return await cache.match(e.request,{ignoreSearch:true})||response;}catch(error){return await cache.match(e.request,{ignoreSearch:true})||Response.error();}})());return;
 }
 e.respondWith((async()=>{const cache=await caches.open(CACHE);const cached=await cache.match(e.request,{ignoreSearch:true});if(cached)return cached;return fetch(e.request);})());
});
