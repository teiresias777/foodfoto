/* Foodfoto Cam service worker · v1.18 · build 20261210.0220
   Pages: network first (always the newest version when online).
   Textures, fonts, background tool and model: cache first (work offline after first use). */
const V='ff-cam-v2.54-20261225';
const SHELL=['./','index.html','help.html','help-en.html','logo.svg','manifest.webmanifest','/img/icon-192.png','/img/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(u.hostname==='gc.zgo.at'||u.hostname.endsWith('goatcounter.com'))return;
  const isPage=r.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/');
  if(isPage&&u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  const cacheable=u.origin===location.origin||/(^|\.)(jsdelivr\.net|googleapis\.com|gstatic\.com)$/.test(u.hostname);
  if(!cacheable||u.pathname.endsWith('.mp4'))return; /* videos stream from the network (range requests) */
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
