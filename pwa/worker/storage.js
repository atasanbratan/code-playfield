/* Content-addressed assets and atomic package manifests. */
const inventory = self.CODE_PLAYFIELD_PRECACHE;
const appScope = self.registration.scope;
const prefix = "code-playfield-packages-";
const hubCacheName = prefix + "hub-" + inventory.hub.version;
const blobCacheName = prefix + "objects";
const metadataCacheName = prefix + "metadata";
const urlFor = path => new URL(path, appScope).href;
const objectKey = file => urlFor("pwa/object/" + file[1] + "/" + file[0].split(".").pop());
const packageKey = id => urlFor("pwa/package/" + id);
const textFile = path => /\.(html|css|js|svg|webmanifest|txt)$/.test(path);

async function digestBytes(data) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function getTarget(id) {
  const summary = inventory.games[id];
  const response = await fetch(urlFor(summary.manifest), { cache: "reload" });
  if (!response.ok) throw new Error("Game package not available");
  const pack = await response.json();
  const hash = await digestBytes(new TextEncoder().encode(JSON.stringify(pack.files)));
  if (hash !== summary.version || pack.version !== summary.version) throw new Error("Game package changed");
  return pack;
}

async function matchesFile(response, file) {
  if (!response?.ok) return false;
  const raw = await response.clone().arrayBuffer();
  const data = textFile(file[0])
    ? new TextEncoder().encode(new TextDecoder().decode(raw).replace(/\r\n/g, "\n")) : raw;
  return await digestBytes(data) === file[1];
}

async function loadFile(file, legacy) {
  // Reuse old installation bytes where they match exactly.
  const path = file[0].replace("shared/vendor/three-0.188.0/", "games/orbital-shield/vendor/");
  let response = legacy && await legacy.match(urlFor(path));
  if (await matchesFile(response, file)) return response;
  response = await fetch(urlFor(file[0]));
  if (await matchesFile(response, file)) return response;
  response = await fetch(urlFor(file[0]), { cache: "reload" });
  if (!await matchesFile(response, file)) throw new Error("File is missing or changed: " + file[0]);
  return response;
}

async function readPackage(id) {
  const metadata = await caches.open(metadataCacheName);
  const response = await metadata.match(packageKey(id));
  return response ? response.json() : null;
}

async function writePackage(id, pack) {
  const metadata = await caches.open(metadataCacheName);
  if (pack) await metadata.put(packageKey(id), new Response(JSON.stringify(pack)));
  else await metadata.delete(packageKey(id));
}

async function complete(pack) {
  if (!pack) return false;
  const cache = await caches.open(blobCacheName);
  for (const file of pack.files) {
    if (!await cache.match(objectKey(file))) return false;
  }
  return true;
}

async function cleanObjects() {
  const metadata = await caches.open(metadataCacheName);
  const used = new Set();
  for (const key of await metadata.keys()) {
    const pack = await (await metadata.match(key)).json();
    for (const file of pack.files) used.add(objectKey(file));
  }
  const objects = await caches.open(blobCacheName);
  for (const key of await objects.keys()) {
    if (!used.has(key.url)) await objects.delete(key);
  }
}
