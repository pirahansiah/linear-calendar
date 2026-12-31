var CACHE='lc-v10';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  // never intercept the version check or the worker script itself: must always hit the network
  if(e.request.url.indexOf('sw.js')!==-1) return;
  // Navigations: network first so a new version shows up on the next launch; cache fallback when offline.
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(function(resp){
      try{ var cp=resp.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cp); }); }catch(_){}
      return resp;
    }).catch(function(){
      return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(r){
    if(r) return r;
    return fetch(e.request).then(function(resp){
      try{ if(resp && resp.status===200 && resp.type==='basic'){ var cp=resp.clone(); caches.open(CACHE).then(function(c){c.put(e.request,cp);}); } }catch(_){}
      return resp;
    }).catch(function(){ return caches.match('./index.html'); });
  }));
});
