// Önce internetteki güncel dosya; internet yoksa son indirilen kopya
const DEPO='urfa-city-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(a=>/^urfa-city-\d+$/.test(a)&&a!==DEPO).map(a=>caches.delete(a)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!(u.origin===location.origin&&u.href.startsWith(self.registration.scope)||u.href.includes('/three')))return;
 const yerel=u.origin===location.origin;
 e.respondWith((async()=>{
  const depo=await caches.open(DEPO);
  try{const c=yerel?await fetch(r.url,{cache:'no-cache'}):await fetch(r);
   if(c.ok||c.type==='opaque')e.waitUntil(depo.put(r.url,c.clone()));return c}
  catch(h){const c=await depo.match(r.url,{ignoreSearch:yerel});if(c)return c;throw h}
 })());
});
