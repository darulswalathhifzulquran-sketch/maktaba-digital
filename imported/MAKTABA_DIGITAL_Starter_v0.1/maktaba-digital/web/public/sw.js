/* No document, API, authentication or PDF caching. Only an offline explanation. */
const CACHE='maktaba-public-offline-v1';
const PUBLIC=['/offline.html','/branding/icon-192.png','/branding/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(PUBLIC))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('maktaba-public-offline-')&&key!==CACHE).map(key=>caches.delete(key))))));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(PUBLIC.includes(url.pathname)&&!url.search){event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(event.request))||fetch(event.request)));return;}
 // Do not intercept private or PDF routes, even when offline.
 if(event.request.mode==='navigate'&&!/^\/(api|admin|reader|pdf-reader|read)(\/|$)/.test(url.pathname))event.respondWith(fetch(event.request).catch(()=>caches.open(CACHE).then(cache=>cache.match('/offline.html'))));
});
