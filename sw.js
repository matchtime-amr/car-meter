var C='fuel-meter-v5';
var ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(function(c){return c.addAll(ASSETS);}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(function(res){
      var cp=res.clone();
      caches.open(C).then(function(c){c.put('./index.html',cp);});
      return res;
    }).catch(function(){return caches.match('./index.html');}));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){
    return r||fetch(e.request).then(function(res){
      var cp=res.clone();
      caches.open(C).then(function(c){c.put(e.request,cp);});
      return res;
    }).catch(function(){return caches.match('./index.html');});
  }));
});
