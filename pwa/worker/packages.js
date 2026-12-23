/* All edits are serialized so concurrent saves and removals cannot race. */
let changes = Promise.resolve();
function serialize(action) {
  const result = changes.then(action);
  changes = result.catch(() => {});
  return result;
}

async function packageStatus(id) {
  const target = inventory.games[id];
  const saved = await readPackage(id);
  const ready = await complete(saved);
  return {
    id,
    ready,
    update: ready && saved.version !== target.version,
    bytes: target.bytes,
    savedBytes: ready ? saved.files.reduce((total, file) => total + file[2], 0) : 0,
  };
}

async function savePackage(id, progress, legacy, automatic = false) {
  const old = await readPackage(id);
  const version = inventory.games[id].version;
  if (await complete(old) && (automatic || old.version === version)) return packageStatus(id);
  const target = await getTarget(id);

  const objects = await caches.open(blobCacheName);
  const total = target.files.reduce((n, file) => n + file[2], 0);
  let done = 0;
  try {
    for (const file of target.files) {
      const key = objectKey(file);
      if (!await objects.match(key)) await objects.put(key, await loadFile(file, legacy));
      done += file[2];
      progress?.({ done, total });
    }
    if (!await complete(target)) throw new Error("Incomplete offline game");
    // Publish the new manifest only after all required assets exist.
    await writePackage(id, target);
  } finally {
    // If interrupted, the previous manifest still owns the previous version.
    await cleanObjects();
  }
  return packageStatus(id);
}

async function removePackage(id) {
  await writePackage(id, null);
  await cleanObjects();
  return packageStatus(id);
}

async function installHub() {
  const cache = await caches.open(hubCacheName);
  const names = await caches.keys();
  const oldName = names.find(name => name.startsWith("code-playfield-pwa-"));
  const legacy = oldName ? await caches.open(oldName) : null;
  for (const file of inventory.hub.files) {
    if (!await cache.match(urlFor(file[0]))) await cache.put(urlFor(file[0]), await loadFile(file, legacy));
  }
  // Users of the original all-games PWA keep both games. A new install saves none.
  if (legacy) {
    for (const id of Object.keys(inventory.games)) {
      if (await legacy.match(urlFor("games/" + id + "/index.html"))) {
        await savePackage(id, null, legacy);
      }
    }
  }
}

async function activateHub() {
  const names = await caches.keys();
  for (const name of names) {
    const oldHub = name.startsWith(prefix + "hub-") && name !== hubCacheName;
    if (oldHub || name.startsWith("code-playfield-pwa-")) await caches.delete(name);
  }
  await self.clients.claim();
}
