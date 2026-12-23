import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const checker = fileURLToPath(new URL("../tools/check-style.js", import.meta.url));

function runCheck(context, exceptions, lines) {
  const root = mkdtempSync(join(tmpdir(), "playfield-style-"));
  // Only delete this test's newly created, unique temporary fixture.
  context.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "tools"));
  writeFileSync(join(root, "tools", "line-limit-exceptions.json"), JSON.stringify(exceptions));
  writeFileSync(join(root, "level.js"), Array(lines).fill("// test fixture").join("\n") + "\n");
  return spawnSync(process.execPath, [checker], { cwd: root, encoding: "utf8" });
}

test("file longer than the default is rejected without an exception", (context) => {
  const result = runCheck(context, {}, 101);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /101 lines/);
});

test("a cohesive file can exceed the default with a documented limit", (context) => {
  const result = runCheck(context, {
    "level.js": { maxLines: 125, reason: "Keep the complete level layout together." },
  }, 101);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Documented exceptions: 1/);
});

test("exceptions do not remove the file-specific limit", (context) => {
  const result = runCheck(context, {
    "level.js": { maxLines: 125, reason: "Keep the complete level layout together." },
  }, 126);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /126 lines/);
});

test("exceptions must include a reason", (context) => {
  const result = runCheck(context, { "level.js": { maxLines: 125, reason: "" } }, 101);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /needs an integer maxLines/);
});
