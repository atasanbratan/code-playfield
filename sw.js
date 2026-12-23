/* Lightweight shell; game packages are downloaded independently. */
importScripts("./pwa/precache.js", "./pwa/worker/storage.js",
  "./pwa/worker/packages.js", "./pwa/worker/routes.js");

self.addEventListener("install", event => {
  event.waitUntil(installHub().then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(activateHub());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method === "GET" && request.url.startsWith(appScope)) {
    event.respondWith(serve(request));
  }
});

self.addEventListener("message", event => {
  const { action, id } = event.data || {};
  const port = event.ports[0];
  if (!port || !Object.hasOwn(inventory.games, id)) return;
  event.waitUntil(serialize(async () => {
    try {
      let result;
      if (action === "status") result = await packageStatus(id);
      else if (action === "remove") result = await removePackage(id);
      else if (action === "save" || action === "auto") {
        result = await savePackage(id, progress => port.postMessage({ progress }), null, action === "auto");
      } else throw new Error("Unknown package action");
      port.postMessage({ result });
    } catch (error) {
      port.postMessage({ error: error.message });
    }
  }));
});
