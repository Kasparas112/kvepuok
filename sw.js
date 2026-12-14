const C='kvepuok-v17',F=['./','index.html','course/lt.json','course/en.json','manifest.json','icon-192.png','icon-512.png','icon-180.png','icon-maskable-192.png','icon-maskable-512.png','vendor/jszip.min.js','fonts/figtree-latin.woff2','fonts/figtree-latin-ext.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
/* every successful same-origin GET (index.html, i18n/*.json, course/*.json, ...) is cached at runtime, so a language used once also works offline */
const keep=(q,r)=>{if(r.ok||r.type==='opaque'){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}return r};
const cached=q=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('./'):null));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||!q.url.startsWith('http'))return;
  const html=q.mode==='navigate'||(q.headers.get('accept')||'').includes('text/html');
  if(html){
    /* network first, but fall back to the cache after 3 s so a slow connection never blocks the app */
    e.respondWith(new Promise(res=>{
      let done=false;
      const fin=r=>{if(!done){done=true;res(r)}};
      const tm=setTimeout(()=>cached(q).then(r=>{if(r)fin(r)}),3000);
      fetch(q).then(r=>{clearTimeout(tm);keep(q,r);fin(r)})
        .catch(()=>{clearTimeout(tm);cached(q).then(r=>fin(r||Response.error()))});
    }));
    return;
  }
  e.respondWith(fetch(q).then(r=>keep(q,r)).catch(()=>cached(q).then(r=>r||Response.error())));
});
