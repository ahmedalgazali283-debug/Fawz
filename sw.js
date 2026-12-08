/* FAWZ service worker — offline-first for app shell + real data */
const CACHE="fawz-v3.0.0";
const CORE=[
  "index.html","css/app.css","js/app.js","data/broadcasters.js","manifest.webmanifest",
  "data/leagues.json","data/teams.json","data/matches.json","data/news.json",
  "assets/icon-192.png","assets/icon-512.png"
];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"}))).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  // cache-first for same-origin (app shell, data, local logos)
  if(url.origin===location.origin){
    e.respondWith(
      caches.match(req).then(hit=>hit||fetch(req).then(res=>{
        const cp=res.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); return res;
      }).catch(()=>caches.match("index.html")))
    );
    return;
  }
  // remote (fonts, news images, fallback logos): stale-while-revalidate
  e.respondWith(
    caches.match(req).then(hit=>{
      const net=fetch(req).then(res=>{ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); return res; }).catch(()=>hit);
      return hit||net;
    })
  );
});
