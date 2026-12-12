// The release builder embeds the verified inventory and staging implementation.
const scope = self.registration.scope;
const scopePrefix = 'draw-buddy:' + scope + ':';
const cacheName = scopePrefix + inventory.release;
const allowed = new Set(Object.keys(inventory.files).map(path => new URL(path, scope).href));
const verifiedKey = scope + '?draw-buddy-verified';
const entry = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      await stageOfflineCandidate(inventory, {scope, cacheStorage: caches, fetchAsset: fetch,
        cacheName, isVerified: cache => cache.match(verifiedKey),
        onVerified: cache => cache.put(verifiedKey, new Response(inventory.release))});
    } catch (error) {
      for (const client of await self.clients.matchAll({includeUncontrolled:true,type:'window'})) {
        if (client.url.startsWith(scope)) client.postMessage({type:'draw-buddy-install-failed'});
      }
      throw error;
    }
  })());
});

// The browser keeps this worker waiting while any previous-release clients exist.
// No skipWaiting, clients.claim, forced reload or project database mutation.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Retain the current and previous releases. Only prune a recorded older
    // activation, never an installing worker's independent candidate cache.
    try {
      const metadata = await caches.open(scopePrefix + 'history');
      const key = scope + '?draw-buddy-cache-history';
      const stored = await metadata.match(key);
      const history = stored ? await stored.json() : [];
      const retained = [...new Set([cacheName, ...history])].slice(0, 2);
      await metadata.put(key, new Response(JSON.stringify(retained)));
      for (const old of history) {
        if (typeof old === 'string' && old.startsWith(scopePrefix) && !retained.includes(old)) {
          await caches.delete(old);
        }
      }
    } catch {
      // Metadata cleanup is optional. The verified release cache remains usable.
    }
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const offlineEntry = event.request.mode === 'navigate' &&
    (url.pathname === new URL(scope).pathname || url.pathname === new URL(entry).pathname) &&
    url.origin === new URL(scope).origin;
  // Build assets are immutable within the controlling worker, including cache-busting URLs.
  url.search = '';
  const key = offlineEntry ? entry : url.href;
  if (!allowed.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) ?? new Response('Draw Buddy release asset unavailable', {status:503});
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'draw-buddy-offline-status' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    const marker = await cache.match(verifiedKey);
    const ready = marker && await marker.text() === inventory.release &&
      (await Promise.all([...allowed].map(key => cache.match(key)))).every(Boolean);
    event.ports[0].postMessage({ready:Boolean(ready),release:inventory.release});
  })());
});
