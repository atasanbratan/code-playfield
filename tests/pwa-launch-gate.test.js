import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { createGameLaunch } from "../pwa/loading-flow.js";

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}

function fixture(connected, delay = 20) {
  const preparation = deferred(), offered = deferred(), opened = deferred();
  const events = [];
  let report;
  const launch = createGameLaunch({
    prepare: progress => { report = progress; return preparation.promise; },
    open: () => { events.push("open"); opened.resolve(); },
    waitForWorker: async () => { events.push("controlled"); },
    online: () => connected,
    progress: value => events.push(value),
    slow: () => { events.push("offer"); offered.resolve(); },
    failed: error => events.push(error.message),
    delay
  });
  return { launch, preparation, offered, opened, events, notify: value => report(value) };
}

test("fast verified launch retains true progress and opens once without online fallback", async () => {
  const f = fixture(true);
  const run = f.launch.prepareThenOpen();
  f.notify("50% verified");
  f.preparation.resolve();
  await run;
  await f.launch.start();
  await f.launch.prepareThenOpen();
  assert.deepEqual(f.events, ["50% verified", "controlled", "open"]);
});

test("stalled online request offers play early; later worker error cannot change gameplay", async () => {
  const f = fixture(true);
  const run = f.launch.prepareThenOpen();
  await f.offered.promise;
  assert.deepEqual(f.events, ["offer"]);
  await Promise.all([f.launch.start(), f.launch.start()]);
  f.notify("late progress");
  f.preparation.reject(Error("Download timed out"));
  await run;
  assert.deepEqual(f.events, ["offer", "open"]);
});

test("waiting through a slow but verified download still launches automatically", async () => {
  const f = fixture(true);
  const run = f.launch.prepareThenOpen();
  await f.offered.promise;
  f.notify("100% verified");
  f.preparation.resolve();
  await run;
  assert.deepEqual(f.events, ["offer", "100% verified", "controlled", "open"]);
});

test("playing online leaves preparation running but late verified completion cannot reenter startup", async () => {
  const f = fixture(true);
  const run = f.launch.prepareThenOpen();
  await f.offered.promise;
  await f.launch.start();
  f.preparation.resolve();
  await run;
  assert.deepEqual(f.events, ["offer", "open"]);
});

test("offline stalled status attempts to open saved assets without waiting for timeout", async () => {
  const f = fixture(false);
  const run = f.launch.prepareThenOpen();
  await f.opened.promise;
  f.preparation.reject(Error("Offline status unavailable"));
  await run;
  assert.deepEqual(f.events, ["open"]);
});

test("current worker responds explicitly to unknown game IDs instead of silently dropping requests", async () => {
  const handlers = {};
  const context = {
    self: { addEventListener: (name, handler) => { handlers[name] = handler; } },
    inventory: { games: { checkers: {} } },
    importScripts() {}
  };
  runInNewContext(await readFile("sw.js", "utf8"), context);
  const replies = [];
  handlers.message({ data: { action: "status", id: "future-game" },
    ports: [{ postMessage: reply => replies.push(reply) }] });
  assert.equal(replies.length, 1);
  assert.match(replies[0].error, /not in the offline catalog/);
});
