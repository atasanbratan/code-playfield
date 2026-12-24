import { test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { file, workerFixture } from "./fixtures/package-worker.js";

test("parallel verified downloads report monotonic bytes and reuse identical assets", async () => {
  const first = file("games/one/index.html", "one");
  const shared = file("shared/engine.js", "engine");
  const alias = file("games/one/alias.js", "engine");
  const files = [first, shared, alias];
  const version = createHash("sha256").update(JSON.stringify(files)).digest("hex").slice(0, 32);
  const manifest = "pwa/catalog/one.txt";
  const inventory = { hub: { version: "hub", files: [] },
    games: { one: { version, manifest, bytes: files.reduce((n, asset) => n + asset[2], 0) } } };
  const responses = new Map([[first[0], "one"], [shared[0], "engine"], [alias[0], "engine"],
    [manifest, JSON.stringify({ version, files })]]);
  const f = await workerFixture(inventory, responses);
  const progress = await f.run('(async()=>{const values=[];await savePackage("one",n=>values.push(n));'
    + 'return values})()');
  assert.ok(progress.every((entry, i) => i === 0 || entry.done >= progress[i - 1].done));
  assert.equal(progress.at(-1).done, progress.at(-1).total);
  assert.equal(f.fetches.filter(path => path === alias[0] || path === shared[0]).length, 1);
  assert.equal((await f.run('packageStatus("one")')).ready, true);
});
