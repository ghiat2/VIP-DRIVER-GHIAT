const V='vip-v6',TILES='vip-tiles',A=['./','index.html','manifest.json','icon.svg','minimap.js','extras.js','extras2.js','native.js','dev.jpg','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(A.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!==TILES).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin!==location.origin){
  if(/tile\.openstreetmap|arcgisonline|cartocdn/.test(u.host)){e.respondWith(caches.open(TILES).then(async c=>{const h=await c.match(r);const n=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x}).catch(()=>h||Response.error());return h||n}))}
  return}
 /* الملفات الخاصة بالتطبيق: الشبكة أولاً (لتصل التحديثات فوراً) ثم الكاش عند انقطاع الإنترنت */
 e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))))});
