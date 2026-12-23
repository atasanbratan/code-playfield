function appPath(request) {
  return new URL(request.url).pathname.slice(new URL(appScope).pathname.length);
}

function canonicalPath(path) {
  return !path || path.endsWith("/") ? path + "index.html" : path;
}

async function gameResponse(path) {
  if (!path.startsWith("games/") && !path.startsWith("shared/")) return null;
  const gameId = path.match(/^games\/([^/]+)\//)?.[1];
  const ids = gameId ? [gameId] : Object.keys(inventory.games);
  const objects = await caches.open(blobCacheName);
  for (const id of ids) {
    const saved = await readPackage(id);
    const file = saved?.files.find(entry => entry[0] === path);
    if (file) {
      const response = await objects.match(objectKey(file));
      if (response) {
        // A synthetic response uses the requested URL as the module's base.
        return new Response(response.body, { status: response.status, headers: response.headers });
      }
    }
  }
  return null;
}

async function serve(request) {
  const path = canonicalPath(appPath(request));
  const hub = await caches.open(hubCacheName);
  const cached = await hub.match(urlFor(path)) || await gameResponse(path);
  if (cached) return cached;
  try {
    return await fetch(request);
  } catch {
    if (request.mode === "navigate") {
      const page = await hub.match(urlFor("pwa/offline.html"));
      const html = (await page.text()).replace("<head>", '<head><base href="' + urlFor("pwa/") + '">');
      return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    }
    return Response.error();
  }
}
