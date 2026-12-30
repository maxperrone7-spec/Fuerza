const V='fuerza-v13b';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png',
 'barlow-400.woff2','barlow-500.woff2','barlow-600.woff2','barlow-condensed-500.woff2','barlow-condensed-600.woff2','barlow-condensed-700.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);if(url.origin!==location.origin)return;
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      const cache=await caches.open(V);
      try{
        const net=await Promise.race([fetch(req),new Promise((_,rej)=>setTimeout(()=>rej(new Error('lento')),3500))]);
        if(net&&net.ok)cache.put('index.html',net.clone());
        return net;
      }catch(err){return (await cache.match('index.html'))||(await cache.match('./'))||Response.error()}
    })());
    return;
  }
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(net=>{if(net.ok){const cp=net.clone();caches.open(V).then(c=>c.put(req,cp))}return net})));
});
