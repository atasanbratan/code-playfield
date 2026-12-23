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

test("offline inventory includes both pages, their 3D dependencies and app icons", () => {
  const needed = [
    "./", "games/gravity-shift/", "games/orbital-shield/",
    "games/gravity-shift/src/main.js", "games/orbital-shield/src/main.js",
    "games/orbital-shield/vendor/three.core.js", "games/orbital-shield/vendor/three.module.js",
    "pwa/install.js", "pwa/offline.html", "assets/icons/icon-512.png",
  ];
  for (const path of needed) assert.ok(inventory.files.includes(path), path);
  assert.match(inventory.version, /^[0-9a-f]{16}$/);
  assert.equal(new Set(inventory.files).size, inventory.files.length);
});
