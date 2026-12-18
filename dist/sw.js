/* Static entry points only. Do not persist any request to /api, a query,
   an external URL, a sign image or an authenticated response. */
const prefix='accessai-v5-'+self.registration.scope+'-';
const cacheKey=prefix+'7f6507102cc4ca';
const urls=["index.html","app-v5.js","app-v5.css","assets/mark.svg","app.webmanifest"].map(name=>new URL(name,self.registration.scope).href);
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheKey);
    await Promise.all(urls.map(async url=>{
      const res=await fetch(url,{cache:'reload',credentials:'omit',redirect:'error'});
      if(!res.ok||/private|no-store/i.test(res.headers.get('Cache-Control')||''))throw Error('No cacheable shell');
      if(url.endsWith('index.html')&&!(await res.clone().text()).includes('app-v5.js'))throw Error('Unexpected shell');
      await cache.put(url,res);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheKey)await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const address=req.url===self.registration.scope?urls[0]:req.url;
  if(!urls.includes(address))return;
  event.respondWith((async()=>{
    try{return await fetch(req)}
    catch{
      const cache=await caches.open(cacheKey);
      return await cache.match(address)||Response.error();
    }
  })());
});
