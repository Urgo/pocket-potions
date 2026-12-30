// Network first, cache as the fallback: new versions show up straight away and the game still opens offline.
// V must match the ?v= in index.html. Raising it keeps a page from mixing old and new files.
const V='8', C='pocketpotions-'+V, FILES=['./','css/style.css?v='+V,'js/data.js?v='+V,'js/art.js?v='+V,'js/game.js?v='+V,'js/ui.js?v='+V,'manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('pocketpotions-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)));}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match(e.request,{ignoreSearch:true})).then(r=>r||Response.error()))); });
