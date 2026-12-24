import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

test("SUNVAULT offline package contains the complete compact game", async () => {
  const packageData = JSON.parse(await readFile("pwa/catalog/sunvault.txt", "utf8"));
  assert.equal(packageData.files.length, 79);
  assert.ok(packageData.files.reduce((total, file) => total + file[2], 0) < 1_500_000);
  for (const [path, expected, length] of packageData.files) {
    const file = await readFile(path);
    const bytes = /\.(html|css|js|svg|webmanifest)$/.test(path)
      ? Buffer.from(file.toString("utf8").replace(/\r\n/g, "\n")) : file;
    assert.equal(bytes.length, length, path);
    assert.equal(createHash("sha256").update(bytes).digest("hex").slice(0, 32), expected, path);
  }
  assert.ok(packageData.files.some(([path]) => path.endsWith("/ui/audio.js")));
  assert.ok(packageData.files.some(([path]) => path.endsWith("/ui/shatter.js")));
  assert.ok(packageData.files.some(([path]) => path.endsWith("/model/levels-expansion.js")));
  assert.ok(packageData.files.some(([path]) => path.endsWith("/styles/progression.css")));
  assert.ok(packageData.files.some(([path]) => path.endsWith("/audio/match.bin")));
  assert.ok(packageData.files.some(([path]) => path.endsWith("/model/turn-trace.js")));
});
