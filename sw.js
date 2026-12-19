/* Offline copy of the app. The cache name carries the version, so each release replaces the old copy. */
const CACHE="asc-3.10-alpha";
const PDF_MAKER="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
const FILES=["./", "index.html", "manifest.webmanifest", "app1.js", "app2.js", "app3.js", "designed-by-claude.css", "designed-by-claude.js"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await Promise.all(FILES.map(async f=>{const r=await fetch(new Request(f,{cache:"reload"}));if(!r.ok)throw new Error(f+" "+r.status);await c.put(f==="./"?"index.html":f,r)}));
  try{await c.put(PDF_MAKER,await fetch(PDF_MAKER,{mode:"no-cors"}))}catch(err){}   /* the PDF maker is cached again on first use if this missed */
  await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(e.request.url===PDF_MAKER){
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(PDF_MAKER);if(hit)return hit;const r=await fetch(e.request);if(r&&(r.ok||r.type==="opaque"))c.put(PDF_MAKER,r.clone());return r}));return}
  if(u.origin!==location.origin)return;
  const key=e.request.mode==="navigate"?"index.html":u.pathname.split("/").pop()||"index.html";
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(e.request)))});
