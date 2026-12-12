import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digest } from './release_inventory.mjs';
import { stageOfflineCandidate } from './offline_candidate.mjs';

function fixture() {
  const paths=['index.html','flutter_bootstrap.js','main.dart.js','project_store.js',
    'image_export.js','manifest.json','canvaskit/canvaskit.wasm'];
  const files=Object.fromEntries(paths.map(path=>[path,digest(path)]));
  const inventory={inventorySchema:1,projectSchema:1,contentDelivery:'bundled',
    workerProtocol:1,contentCompatibility:1,files,release:digest(JSON.stringify(files))};
  const active=new Map([['prior asset','prior bytes']]);
  const caches=new Map([['prior',active]]);
  const options={
    scope:'https://example.test/draw-buddy/',
    cacheStorage:{
      async open(name) {
        const entries=new Map();
        caches.set(name,entries);
        return {async put(key,response) { entries.set(key,await response.text()); }};
      },
      async delete(name) { return caches.delete(name); },
    },
    async fetchAsset(url) {
      return new Response(new URL(url).pathname.replace('/draw-buddy/',''));
    },
  };
  return {inventory,options,caches,active};
}

test('complete verified release stages without modifying the active cache', async ()=>{
  const {inventory,options,caches,active}=fixture();
  const result=await stageOfflineCandidate(inventory,options);
  assert.equal(result.status,'STAGED');
  assert.equal(caches.get(result.cacheName).size,Object.keys(inventory.files).length);
  assert.deepEqual(active,new Map([['prior asset','prior bytes']]));
});

test('missing, interrupted, or altered assets discard only the candidate', async ()=>{
  for (const failure of [()=>new Response(null,{status:404}),()=>Promise.reject(Error('offline')),
    ()=>new Response('altered')]) {
    const {inventory,options,caches,active}=fixture();
    const original=options.fetchAsset;
    options.fetchAsset=url=>url.endsWith('main.dart.js')?failure():original(url);
    await assert.rejects(stageOfflineCandidate(inventory,options));
    assert.deepEqual(caches,new Map([['prior',active]]));
  }
});

test('invalid compatibility and escaping asset paths cannot stage', async ()=>{
  const {inventory,options,caches}=fixture();
  await assert.rejects(stageOfflineCandidate({...inventory,projectSchema:99},options),/Unsupported/);
  inventory.files['../another-app']=digest('unexpected');
  inventory.release=digest(JSON.stringify(inventory.files));
  await assert.rejects(stageOfflineCandidate(inventory,options),/Invalid offline asset/);
  assert.deepEqual([...caches.keys()],['prior']);
});

test('worker serves cached startup and assets with the origin unavailable', async ()=>{
  const {runInNewContext}=await import('node:vm');
  const {readFile}=await import('node:fs/promises');
  const source=await readFile(new URL('./offline_worker.js',import.meta.url),'utf8');
  const {inventory,options}=fixture();
  const contents=new Map();
  const caches={
    async open(name) {
      if (!contents.has(name)) contents.set(name,new Map());
      const store=contents.get(name);
      return {
        async put(key,response) { store.set(key,response.clone()); },
        async match(key) { return store.get(key)?.clone(); },
      };
    },
    async has(name) { return contents.has(name); },
    async delete(name) { return contents.delete(name); },
  };
  const handlers={};
  let connected=true;
  const self={
    registration:{scope:options.scope},
    clients:{async matchAll() { return []; }},
    addEventListener(name,handler) { handlers[name]=handler; },
  };
  runInNewContext(source,{self,inventory,caches,URL,Response,Set,JSON,Object,
    stageOfflineCandidate,fetch(url) {
      if (!connected) throw Error('Network disabled');
      return options.fetchAsset(url);
    }});
  let settled;
  const event={waitUntil(promise) { settled=promise; },respondWith(promise) { settled=promise; }};
  handlers.install(event);
  await settled;
  handlers.activate(event);
  await settled;
  connected=false;
  handlers.fetch({...event,request:{url:options.scope,mode:'navigate',method:'GET'}});
  assert.equal(await (await settled).text(),'index.html');
  handlers.fetch({...event,request:{url:options.scope+'main.dart.js',method:'GET'}});
  assert.equal(await (await settled).text(),'main.dart.js');
  let ready;
  handlers.message({...event,data:'draw-buddy-offline-status',ports:[{postMessage(value) { ready=value; }}]});
  await settled;
  assert.equal(ready.ready,true);
  contents.get('draw-buddy:'+options.scope+':'+inventory.release).delete(options.scope+'main.dart.js');
  handlers.fetch({...event,request:{url:options.scope+'main.dart.js',method:'GET'}});
  assert.equal((await settled).status,503);
  handlers.message({...event,data:'draw-buddy-offline-status',ports:[{postMessage(value) { ready=value; }}]});
  await settled;
  assert.equal(ready.ready,false);
});

test('an unverified partial cache is replaced but a damaged verified cache is preserved', async ()=>{
  for (const verified of [false,true]) {
    const {inventory,options,caches}=fixture();
    caches.set('candidate',new Map());
    options.cacheStorage.has=async name=>caches.has(name);
    const open=options.cacheStorage.open;
    options.cacheStorage.open=async name=>caches.has(name)
      ? {async match() { return undefined; }} : open(name);
    const configuration={...options,cacheName:'candidate',isVerified:async()=>verified};
    if (verified) {
      await assert.rejects(stageOfflineCandidate(inventory,configuration),/verified release cache is damaged/);
      assert.equal(caches.get('candidate').size,0);
    } else {
      assert.equal((await stageOfflineCandidate(inventory,configuration)).status,'STAGED');
      assert.equal(caches.get('candidate').size,Object.keys(inventory.files).length);
    }
    assert(caches.has('prior'));
  }
});
