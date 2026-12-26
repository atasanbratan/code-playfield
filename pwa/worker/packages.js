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

// Four simultaneous verified requests keep mobile connections busy without overwhelming them.
async function inParallel(files, action) {
  let cursor = 0, failure;
  async function worker() {
    while (!failure && cursor < files.length) {
      try { await action(files[cursor++]); } catch (error) { failure ??= error; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(files.length, 4) }, worker));
  if (failure) throw failure;
}

async function downloadAssets(files, objects, legacy, progress) {
  const total = files.reduce((n, file) => n + file[2], 0);
  const pending = new Map();
  let done = 0;
  await inParallel(files, async file => {
    const key = objectKey(file);
    if (!pending.has(key)) pending.set(key, (async () => {
      if (!await objects.match(key)) await objects.put(key, await loadFile(file, legacy));
    })());
    await pending.get(key);
    done += file[2];
    progress?.({ done, total });
  });
}

async function savePackage(id, progress, legacy, automatic = false) {
  const old = await readPackage(id);
  const version = inventory.games[id].version;
  if (await complete(old) && (automatic || old.version === version)) return packageStatus(id);
  const target = await getTarget(id);

  const objects = await caches.open(blobCacheName);
  try {
    await downloadAssets(target.files, objects, legacy, progress);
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
  await inParallel(inventory.hub.files, async file => {
    if (!await cache.match(urlFor(file[0]))) await cache.put(urlFor(file[0]), await loadFile(file, legacy));
  });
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
