const CACHE="brothers-shell-76b5fa12da1306e5";
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch('./pack.json',{cache:'reload'});if(!response.ok)throw Error('manifest');
 const pack=await response.clone().json();const cache=await caches.open(CACHE);
 for(let i=0;i<pack.files.length;i+=12){await cache.addAll(pack.files.slice(i,i+12).map(path=>new Request(path,{cache:'reload'})))}
 await cache.put('./pack.json',response);await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('brothers-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return;event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const fresh=await fetch(event.request,{cache:'no-cache'});if(fresh&&fresh.ok)cache.put(event.request,fresh.clone()).catch(()=>{});return fresh}catch{return await cache.match(event.request)||(event.request.mode==='navigate'?await cache.match('./index.html'):Response.error())}})())});

self.addEventListener("message",e=>{if(e.data?.type==="ACTIVATE_UPDATE")self.skipWaiting()});
