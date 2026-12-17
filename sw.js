const V='prime-v1';
const CORE=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
const CDN=['https://cdn.tailwindcss.com/3.4.17','https://fonts.googleapis.com/css2?family=Sora:wght@400;600;800&display=swap'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(V);
    await c.addAll(CORE);
    for(const u of CDN){try{await c.put(u,await fetch(new Request(u,{mode:'no-cors'})))}catch(_){}}
    self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    for(const k of await caches.keys())if(k!==V)await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  if(r.mode==='navigate'){ // Seite: erst Netz (neue Version), sonst Cache
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp));return res}).catch(()=>caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>{ // Rest: Cache sofort, im Hintergrund auffrischen
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
    return hit||net;
  }));
});
