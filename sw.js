/* Code Playfield: one application, one versioned cache for all games. */
importScripts("./pwa/precache.js");

const scope = self.registration.scope;
const cachePrefix = "code-playfield-pwa-";
const cacheName = cachePrefix + self.CODE_PLAYFIELD_PRECACHE.version;
const offlineUrl = new URL("pwa/offline.html", scope).href;
const urls = self.CODE_PLAYFIELD_PRECACHE.files.map(path => new URL(path, scope).href);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    // Fetch a complete, coherent release before activating the new worker.
    await cache.addAll(urls.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function belongsToApp(request) {
  return request.method === "GET" && request.url.startsWith(scope);
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (!belongsToApp(request)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    // All cached paths come from our static, same-origin release inventory.
    // Query parameters do not change game code or assets.
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      return await fetch(request);
    } catch {
      if (request.mode === "navigate") return cache.match(offlineUrl);
      return Response.error();
    }
  })());
});
