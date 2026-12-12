// Shared CacheStorage staging used by the worker and offline regression tests.
const required=['index.html','flutter_bootstrap.js','main.dart.js','project_store.js',
  'image_export.js','manifest.json','canvaskit/canvaskit.wasm'];

async function sha256(bytes) {
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('');
}

export async function stageOfflineCandidate(inventory,{scope,cacheStorage,fetchAsset,cacheName,onVerified,isVerified}) {
  if (inventory?.inventorySchema!==1 || inventory.projectSchema!==1 ||
      inventory.contentDelivery!=='bundled' || inventory.workerProtocol!==1 || inventory.contentCompatibility!==1) {
    throw Error('Unsupported offline inventory');
  }
  const {files,release}=inventory;
  const hashPattern=/^[a-f0-9]{64}$/;
  if (!files || Object.getPrototypeOf(files)!==Object.prototype ||
      !required.every(path=>Object.hasOwn(files,path)) || !hashPattern.test(release) ||
      await sha256(new TextEncoder().encode(JSON.stringify(files)))!==release) {
    throw Error('Incomplete or invalid offline release identity');
  }
  const base=new URL('./',scope);
  const assets=Object.entries(files).map(([path,hash])=>{
    if (!path.split('/').every(part=>/^[a-z0-9._-]+$/i.test(part) && part!=='.' && part!=='..') ||
        !hashPattern.test(hash)) throw Error(`Invalid offline asset entry: ${path}`);
    return {url:new URL(path,base).href,hash};
  });
  cacheName ??= `draw-buddy-stage-${release}-${crypto.randomUUID()}`;
  if (cacheStorage.has && await cacheStorage.has(cacheName)) {
    const existing=await cacheStorage.open(cacheName);
    let valid=true;
    for (const {url,hash} of assets) {
      const response=await existing.match(url);
      if (!response || await sha256(await response.arrayBuffer())!==hash) { valid=false; break; }
    }
    if (valid) {
      await onVerified?.(existing);
      return {cacheName,release,status:'STAGED',assetCount:assets.length};
    }
    if (!isVerified || await isVerified(existing)) throw Error('Existing verified release cache is damaged');
    await cacheStorage.delete(cacheName);
  }
  const cache=await cacheStorage.open(cacheName);
  try {
    for (const {url,hash} of assets) {
      const response=await fetchAsset(url,{cache:'no-store',redirect:'error',credentials:'same-origin'});
      if (!response.ok || (response.url && response.url!==url) ||
          await sha256(await response.clone().arrayBuffer())!==hash) {
        throw Error(`Offline asset failed verification: ${url}`);
      }
      await cache.put(url,response);
    }
    await onVerified?.(cache);
    return {cacheName,release,status:'STAGED',assetCount:assets.length};
  } catch (error) {
    try { await cacheStorage.delete(cacheName); } catch (cleanup) {
      throw new AggregateError([error,cleanup],'Offline staging and candidate cleanup failed');
    }
    throw error;
  }
}
