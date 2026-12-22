// Работа без интернета: сразу отдаём из кэша, в фоне обновляем.
const CACHE='risovalka-5';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','sounds/voice.mp3','sounds/spray.mp3','sounds/pencil.mp3','sounds/crayon.mp3','sounds/water.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('risovalka-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const net=fetch(e.request).then(async r=>{if(r.ok)await (await caches.open(CACHE)).put(e.request,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(m=>m||net));
});
