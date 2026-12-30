import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const manifest = JSON.parse(await readFile("manifest.webmanifest", "utf8"));
const sandbox = { self: {} };
runInNewContext(await readFile("pwa/precache.js", "utf8"), sandbox);
const inventory = sandbox.self.CODE_PLAYFIELD_PRECACHE;

test("the PWA app scope covers the hub and both games, with rotation allowed", () => {
  const origin = "https://atasanbratan.github.io/code-playfield/";
  const scope = new URL(manifest.scope, origin);
  assert.equal(new URL(manifest.start_url, origin).href, origin);
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.orientation, "any");
  for (const shortcut of manifest.shortcuts) {
    assert.ok(new URL(shortcut.url, origin).href.startsWith(scope.href));
  }
});

test("the manifest has correctly sized icons including a maskable icon", async () => {
  for (const icon of manifest.icons) {
    const png = await readFile(icon.src);
    const [width, height] = icon.sizes.split("x").map(Number);
    assert.equal(png.readUInt32BE(16), width);
    assert.equal(png.readUInt32BE(20), height);
  }
  assert.ok(manifest.icons.some(icon => icon.purpose === "maskable"));
  assert.ok(manifest.icons.some(icon => icon.sizes === "192x192"));
  assert.ok(manifest.icons.some(icon => icon.sizes === "512x512"));
});

test("a fresh install contains the hub but no game assets", () => {
  const hub = inventory.hub.files.map(file => file[0]);
  for (const path of ["index.html", "pwa/register.js", "pwa/offline.html", "assets/icons/icon-512.png"]) {
    assert.ok(hub.includes(path), path);
  }
  assert.ok(hub.every(path => !path.startsWith("games/") && !path.startsWith("shared/")));
  assert.ok(hub.includes("assets/hub/checkers-ai.webp"));
  assert.ok(!hub.includes("assets/hub/checkers-ai.svg"));
  assert.ok(inventory.hub.files.reduce((n, file) => n + file[2], 0) < 500000);
});

test("each game is independently versioned and includes its dependencies", async () => {
  const gravity = JSON.parse(await readFile(inventory.games["gravity-shift"].manifest, "utf8"));
  const orbital = JSON.parse(await readFile(inventory.games["orbital-shield"].manifest, "utf8"));
  assert.ok(gravity.files.some(file => file[0] === "games/gravity-shift/index.html"));
  assert.ok(orbital.files.some(file => file[0] === "games/orbital-shield/index.html"));
  assert.ok(orbital.files.some(file => file[0] === "shared/vendor/three-0.188.0/three.core.js"));
  assert.ok(orbital.files.some(file => file[0] === "shared/vendor/three-0.188.0/three.module.js"));
  assert.ok(gravity.files.every(file => !file[0].startsWith("shared/")));
  for (const pack of [gravity, orbital, inventory.hub]) {
    assert.match(pack.version, /^[0-9a-f]{32}$/);
    assert.equal(new Set(pack.files.map(file => file[0])).size, pack.files.length);
    assert.ok(pack.files.every(([, hash, bytes]) => /^[0-9a-f]{32}$/.test(hash) && bytes > 0));
  }
});

test("Lake and Laurel is a complete independent offline game", async () => {
  const pack = JSON.parse(await readFile(inventory.games["lake-and-laurel"].manifest, "utf8"));
  assert.equal(pack.files.filter(file => file[0].includes("/matching-pairs/")).length, 20);
  assert.ok(pack.files.some(file => file[0].endsWith("/art/garden-portrait.webp")));
  assert.ok(pack.files.some(file => file[0].endsWith("/src/main.js")));
  assert.ok(pack.files.every(file => file[0].startsWith("games/lake-and-laurel/")));
  assert.ok(pack.files.reduce((n, file) => n + file[2], 0) < 2500000);
});
test("Moonlit Glass has all sixty art files in its own offline package", async () => {
  const pack = JSON.parse(await readFile(inventory.games["moonlit-glass"].manifest, "utf8"));
  for (const [folder, expected] of [["windows", 12], ["boards", 12], ["pieces", 36]]) {
    assert.equal(pack.files.filter(file => file[0].includes("/art/" + folder + "/")).length, expected);
  }
  assert.ok(pack.files.every(file => file[0].startsWith("games/moonlit-glass/")));
  assert.ok(pack.files.reduce((total, file) => total + file[2], 0) < 6000000);
});
