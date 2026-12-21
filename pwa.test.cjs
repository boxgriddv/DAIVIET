const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8'));
assert.equal(manifest.start_url,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.display,'standalone');
assert(manifest.icons.some(i=>i.sizes==='192x192'));
assert(manifest.icons.some(i=>i.sizes==='512x512'&&i.purpose==='maskable'));
for(const icon of manifest.icons){const png=fs.readFileSync('dist/'+icon.src);const [w,h]=icon.sizes.split('x').map(Number);assert.equal(png.readUInt32BE(16),w);assert.equal(png.readUInt32BE(20),h)}
const ORIGIN='https://example.test';
const events={},self={location:{origin:ORIGIN,href:ORIGIN+'/sw.js'},addEventListener(n,f){events[n]=f},skipWaiting:async()=>{},clients:{claim:async()=>{}}};
const stores=new Map();
const caches={async has(k){return stores.has(k)},async open(k){if(!stores.has(k))stores.set(k,new Map());const s=stores.get(k);return{async put(key,response){s.set(key,response.clone())},async match(key){return s.get(key)?.clone()}}},async delete(k){return stores.delete(k)},async keys(){return [...stores.keys()]}};
let network=true,deny=false,corrupt=false;
const fetch=async req=>{
  if(!network)throw Error('offline');
  if(deny)return new Response('Protected',{status:403});
  const u=new URL(typeof req==='string'?req:req.url),file=u.pathname==='/'?'index.html':u.pathname.slice(1);
  if(corrupt&&file==='pro-engine.js')return new Response('<html>sign in</html>');
  return new Response(fs.readFileSync('dist/'+file));
};
const ctx=vm.createContext({self,URL,Response,fetch,caches,crypto:webcrypto});
vm.runInContext(fs.readFileSync('dist/sw.js','utf8'),ctx);
const runEvent=async(name)=>{let promise;events[name]({waitUntil(p){promise=p}});await promise};
const request=async(path,mode='navigate')=>{let result;events.fetch({request:{url:ORIGIN+path,mode,method:'GET'},respondWith(p){result=p}});return result?await result:null};
const status=async()=>{let result,promise;events.message({data:{type:'DM_OFFLINE_STATUS'},waitUntil(p){promise=p},ports:[{postMessage(v){result=v}}]});await promise;return result};
(async()=>{
  network=false;assert.equal((await request('/')).status,503);assert.equal((await status()).ready,false);
  network=true;corrupt=true;await assert.rejects(runEvent('install'));assert.equal((await status()).ready,false);
  corrupt=false;await runEvent('install');await runEvent('activate');assert.equal((await status()).ready,true);
  const online=await request('/');assert.equal(online.status,200);assert((await online.text()).includes('die-master-offline-shell'));
  network=false;const root=await request('/');assert.equal(root.status,200);assert((await root.text()).includes('src="app.js"'));
  for(const p of ['app.js','pro-engine.js','templates.js','pro-export.js','pro-ui.js','drive-archive.js','pwa.js','mobile-pwa.css','assets/dai-viet-design.jpg']){
    const res=await request('/'+p,'same-origin');assert.equal(res.status,200);assert.equal(Buffer.from(await res.arrayBuffer()).compare(fs.readFileSync('dist/'+p)),0);
  }
  assert.equal(await request('/auth/callback'),null);assert.equal(await request('/?token=secret'),null);
  network=true;deny=true;assert.equal((await request('/')).status,403);assert.equal((await request('/app.js','same-origin')).status,403);
  deny=false;
  const [key]=await caches.keys();await caches.delete(key);network=false;assert.equal((await status()).ready,false);assert.equal((await request('/')).status,503);
  console.log('Verified manifest, exact offline assets, successful offline startup, no auth bypass, incomplete cache rejection and device cache loss.');
})().catch(e=>{console.error(e);process.exitCode=1});
