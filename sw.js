/* DINEOS service worker: network first, cache only as an offline fallback for the app shell. Never touches the API. */
const C='dineos-shell-v47b';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('/console.html'):Response.error()))))});

self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){}
  e.waitUntil(self.registration.showNotification(d.title||'DINEOS',{body:d.body||'',tag:d.tag||'dineos',renotify:true,requireInteraction:true,vibrate:[300,120,300,120,500],icon:'/icon-192.png',badge:'/icon-192.png',data:{url:d.url||'/console.html'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=(e.notification.data&&e.notification.data.url)||'/console.html';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if(c.url.includes('console.html')&&'focus' in c)return c.focus()}return self.clients.openWindow(u)}))});
