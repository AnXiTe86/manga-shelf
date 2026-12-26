/* opens the newest version when online, and the saved copy when offline or slow */
const C='manga-shelf-app',OWN=['./','index.html','libarchive.js','worker-bundle.js','libarchive.wasm','manifest.webmanifest','icon-180.png','icon-512.png'];
const fresh=u=>fetch(u,{cache:'no-cache'});
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.all(OWN.map(async u=>{const r=await fresh(u);if(!r.ok)throw Error(u);await c.put(u,r)}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.open(C).then(async c=>{for(const k of await c.keys())if(k.url.startsWith(location.origin)&&new URL(k.url).search)await c.delete(k)}).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),own=u.origin===location.origin;
  /* covers borrowed from the search, once saved, come from the device */
  if((u.hostname==='media.kitsu.app'||u.hostname==='static.wikia.nocookie.net'&&e.request.destination==='image')&&e.request.method==='GET'){e.respondWith(caches.open('manga-shelf-covers').then(c=>c.match(e.request.url)).then(r=>r||fetch(e.request)));return}
  if(e.request.method!=='GET'||!(own||/(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname)))return;
  const key=own?u.origin+u.pathname:e.request;
  e.respondWith(caches.open(C).then(async c=>{
    const old=await c.match(key),net=(own?fresh(key):fetch(e.request)).then(async r=>{if(r.ok||r.type==='opaque')await c.put(key,r.clone());return r});
    if(!old)return net;e.waitUntil(net.catch(()=>{}));
    if(!own)return old;
    return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),2500))]);
  }));
});
