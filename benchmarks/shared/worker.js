// A staged release populates its entire cache before it becomes installable.
const release = __DB_RELEASE__;
const cacheName = `db-shell-${release.version}`;
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  try {
    for (const path of release.assets) {
      const url = new URL(path, self.registration.scope);
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok || response.headers.get('X-DrawBuddy-Release') !== release.version) {
        throw Error('Incomplete or incompatible release');
      }
      await cache.put(url, response);
    }
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
})()));
// Allow the browser to keep the old worker while any old client is open.
// There is deliberately no force-activate or controller-change reload.
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const hit = await cache.match(event.request);
    return hit ?? (event.request.mode === 'navigate' ? await cache.match(new URL('index.html', self.registration.scope)) : undefined)
      ?? fetch(event.request);
  })());
});
