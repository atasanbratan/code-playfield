import { test } from "node:test";
import assert from "node:assert/strict";
import { file, workerFixture } from "./fixtures/package-worker.js";

test("offline license notices verify identically with LF or CRLF", async () => {
  const text = "Original license\nRequired notice\n";
  const entry = file("games/checkers-ai/LICENSE-MIT.txt", text);
  const f = await workerFixture({ hub: { version: "hub", files: [] }, games: {} }, new Map());
  const one = "matchesFile(new Response(" + JSON.stringify(text) + "), " + JSON.stringify(entry) + ")";
  const two = "matchesFile(new Response(" + JSON.stringify(text.replace(/\n/g, "\r\n"))
    + "), " + JSON.stringify(entry) + ")";
  assert.equal(await f.run(one), true);
  assert.equal(await f.run(two), true);
});
