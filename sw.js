/* keeps the app working offline, and picks up a new version the next time it opens */
const C='manga-shelf-app',OWN=['./','index.html','libarchive.js','worker-bundle.js','libarchive.wasm','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||!(u.origin===location.origin||/(fonts\.(googleapis|gstatic)|cdnjs\.cloudflare)\.com$/.test(u.hostname)))return;
  e.respondWith(caches.open(C).then(async c=>{const old=await c.match(e.request,{ignoreSearch:u.origin===location.origin}),net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r});if(old){e.waitUntil(net.catch(()=>{}));return old}return net}));
});
