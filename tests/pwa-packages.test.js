import { test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { file, workerFixture } from "./fixtures/package-worker.js";

const hub = { version: "hub", files: [file("index.html", "home")] };
const first = file("games/one/index.html", "one");
const second = file("games/two/index.html", "two");
const shared = file("shared/engine.js", "engine");
const newer = file("games/one/index.html", "new one");

function setTarget(inventory, responses, id, files) {
  const version = createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 32);
  const manifest = "pwa/catalog/" + id + ".txt";
  inventory.games[id] = { version, manifest, bytes: files.reduce((n, asset) => n + asset[2], 0) };
  responses.set(manifest, JSON.stringify({ version, files }));
}

async function fixture() {
  const inventory = { hub, games: {} };
  const responses = new Map([["index.html", "home"], [first[0], "one"], [second[0], "two"], [shared[0], "engine"]]);
  setTarget(inventory, responses, "one", [first, shared]);
  setTarget(inventory, responses, "two", [second, shared]);
  return { inventory, responses, ...await workerFixture(inventory, responses) };
}

test("install saves no game; two games share one stored library and removal preserves it", async () => {
  const f = await fixture();
  await f.run("installHub()");
  assert.deepEqual(f.fetches, ["index.html"]);
  assert.equal((await f.run('packageStatus("one")')).ready, false);
  await f.run('savePackage("one")');
  await f.run('savePackage("two")');
  assert.equal(f.fetches.filter(path => path === shared[0]).length, 1);
  assert.equal(f.stores.get("code-playfield-packages-objects").size, 3);
  await f.run('removePackage("one")');
  assert.equal((await f.run('packageStatus("two")')).ready, true);
  assert.equal(f.stores.get("code-playfield-packages-objects").size, 2);
  await f.run('removePackage("two")');
  assert.equal(f.stores.get("code-playfield-packages-objects").size, 0);
});

test("failed update retains the old fully playable release; success switches it atomically", async () => {
  const f = await fixture();
  await f.run('savePackage("one")');
  setTarget(f.inventory, f.responses, "one", [newer, shared]);
  await assert.rejects(f.run('savePackage("one")'), /changed/);
  assert.equal((await f.run('packageStatus("one")')).update, true);
  assert.equal(await (await f.run('gameResponse("games/one/index.html")')).text(), "one");
  f.responses.set(first[0], "new one");
  await f.run('savePackage("one")');
  assert.equal((await f.run('packageStatus("one")')).update, false);
  assert.equal(await (await f.run('gameResponse("games/one/index.html")')).text(), "new one");
});

test("interrupted first download cannot claim a game is available offline", async () => {
  const f = await fixture();
  f.responses.delete(shared[0]);
  await assert.rejects(f.run('savePackage("one")'), /Offline/);
  assert.equal((await f.run('packageStatus("one")')).ready, false);
  assert.equal(f.stores.get("code-playfield-packages-objects").size, 0);
});

test("legacy all-game cache migrates without losing either download", async () => {
  const f = await fixture();
  const old = await f.caches.open("code-playfield-pwa-release");
  for (const [path, content] of f.responses) await old.put(f.scope + path, new Response(content));
  for (const path of [...f.responses.keys()]) {
    if (!path.startsWith("pwa/catalog/")) f.responses.delete(path);
  }
  await f.run("installHub()");
  await f.run("activateHub()");
  assert.equal((await f.run('packageStatus("one")')).ready, true);
  assert.equal((await f.run('packageStatus("two")')).ready, true);
  assert.equal(f.stores.has("code-playfield-pwa-release"), false);
  assert.deepEqual(f.fetches, ["pwa/catalog/one.txt", "pwa/catalog/two.txt"]);
});

test("browser eviction reports incomplete packages and allows repair", async () => {
  const f = await fixture();
  await f.run('savePackage("one")');
  const objects = f.stores.get("code-playfield-packages-objects");
  objects.delete(await f.run('(async () => objectKey((await readPackage("one")).files[0]))()'));
  assert.equal((await f.run('packageStatus("one")')).ready, false);
  await f.run('savePackage("one")');
  assert.equal((await f.run('packageStatus("one")')).ready, true);
});

test("low storage cannot displace an already downloaded game", async () => {
  const f = await fixture();
  await f.run('savePackage("one")');
  f.faults.noSpace = true;
  await assert.rejects(f.run('savePackage("two")'), /QuotaExceededError/);
  assert.equal((await f.run('packageStatus("one")')).ready, true);
  assert.equal((await f.run('packageStatus("two")')).ready, false);
});
