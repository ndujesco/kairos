// Offline storage is opt-in and scoped to /demo-audio.html only.
const REVISION = "2533c47b1709";
const CACHE = "kairos-twb-demo-2533c47b1709-12e57bea";
const FILES = [
  "/demo-audio.html",
  "/demo-audio/tracks/01-ai-interview.m4a?v=2661ee6691f2",
  "/demo-audio/tracks/02-itemised-budget.m4a?v=4f16e9b1f8fd",
  "/demo-audio/tracks/03-nin-face-check.m4a?v=b244b1ad2258",
  "/demo-audio/tracks/04-fraud-check.m4a?v=9e25c546ee50",
  "/demo-audio/tracks/05-okefe-donates.m4a?v=836cf0d8241e",
  "/demo-audio/tracks/06-anonymous-donation.m4a?v=9ec255c9e507",
  "/demo-audio/tracks/07-abigail-donates.m4a?v=fe116ea1b3e6",
  "/demo-audio/tracks/08-live-updates.m4a?v=fe9ed7f32b91",
  "/demo-audio/tracks/09-wallet.m4a?v=04186cd40758",
  "/demo-audio/tracks/10-pay-fees.m4a?v=003dfeada528",
  "/demo-audio/tracks/11-donor-receipt.m4a?v=690563ef4369",
  "/demo-audio/all.m4a?v=dc34bc4907d7"
];
const COMPLETE = '/demo-audio/.complete?cache=' + CACHE;
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
const tell = (client, data) => client?.postMessage({ ...data, revision: REVISION });
let saving = null;
async function save(client) {
 try {
  const cache = await caches.open(CACHE);
  await cache.delete(COMPLETE);
  for(let i=0; i<FILES.length; i++) {
   const response = await fetch(FILES[i], {cache:'reload'});
   if(!response.ok || response.status!==200) throw new Error('Download failed');
   await cache.put(FILES[i],response);
   tell(client,{type:'progress',done:i+1,total:FILES.length});
  }
  await cache.put(COMPLETE,new Response('complete'));
  for(const name of await caches.keys())if(name.startsWith('kairos-twb-demo-')&&name!==CACHE)await caches.delete(name);
  tell(client,{type:'saved'});
 } catch {
  tell(client,{type:'failed'});
 }
}
self.addEventListener('message',event=>{
 if(event.data?.revision!==REVISION)return;
 if(event.data.type==='save'){
  if(!saving)saving=save(event.source).finally(()=>{saving=null;});
  event.waitUntil(saving);
 }
 if(event.data.type==='status')event.waitUntil((async()=>{const cache=await caches.open(CACHE);if(await cache.match(COMPLETE))tell(event.source,{type:'saved'});})());
});
async function ranged(request,cached){
 const range=request.headers.get('range');
 if(!range)return cached;
 const bytes=await cached.arrayBuffer(),size=bytes.byteLength;
 const match=/^bytes=(\d*)-(\d*)$/.exec(range);
 if(!match || (!match[1]&&!match[2]))return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
 let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 let end=match[1]?(match[2]?Math.min(Number(match[2]),size-1):size-1):size-1;
 if(start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${size}`}});
 const headers=new Headers(cached.headers);headers.set('Content-Range',`bytes ${start}-${end}/${size}`);headers.set('Content-Length',String(end-start+1));headers.set('Accept-Ranges','bytes');
 return new Response(bytes.slice(start,end+1),{status:206,statusText:'Partial Content',headers});
}
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname!=='/demo-audio.html'&&!url.pathname.startsWith('/demo-audio/'))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(url.pathname==='/demo-audio.html'){
   try{return await fetch(event.request);}catch{const saved=await cache.match('/demo-audio.html');if(saved)return saved;throw new Error('Page not saved');}
  }
  const cached=await cache.match(event.request.url);
  return cached?await ranged(event.request,cached):fetch(event.request);
 })());
});
