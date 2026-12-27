import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { askWorker, prepareGame, progressDetails } from "../pwa/loading-flow.js";

const ids = (await readdir("games", { withFileTypes: true }))
  .filter(entry => entry.isDirectory()).map(entry => entry.name);

test("all game entry pages expose a loading panel before the game script", async () => {
  for (const id of ids) {
    const html = await readFile("games/" + id + "/index.html", "utf8");
    const panel = html.indexOf('id="game-loading"');
    assert.ok(panel >= 0 && panel < html.indexOf('src="../../pwa/game-loading.js"'), id);
    assert.match(html, /<body data-game-launch aria-busy="true">/);
    assert.ok(html.includes('data-game="' + id + '"'));
    assert.match(html, /<progress max="1" aria-label="Game asset progress">/);
    assert.ok(html.includes('href="../../pwa/game-loading.css"'));
    assert.ok(html.includes('href="">Retry</a>'));
    assert.ok(!html.includes('src="./src/main.js"'));
  }
});

test("prepare opens an already-saved game without downloading or requiring a connection", async () => {
  const calls = [];
  const cached = { ready: true, update: true };
  const result = await prepareGame({
    request: async action => { calls.push(action); return cached; },
    online: () => false,
    progress: () => assert.fail("No download expected")
  });
  assert.equal(result, cached);
  assert.deepEqual(calls, ["status"]);
});

test("first launch waits for verified package and forwards actual progress", async () => {
  const steps = [];
  const calls = [];
  const prepared = await prepareGame({
    request: async (action, notify) => {
      calls.push(action);
      if (action === "status") return { ready: false };
      notify({ done: 100, total: 1000 });
      notify({ done: 1000, total: 1000 });
      return { ready: true };
    },
    online: () => true,
    progress: info => steps.push(info)
  });
  assert.equal(prepared.ready, true);
  assert.deepEqual(calls, ["status", "auto"]);
  assert.deepEqual(steps, [{ done: 100, total: 1000 }, { done: 1000, total: 1000 }]);
});

test("offline unprepared game and incomplete downloads fail rather than claim readiness", async () => {
  const request = async action => ({ ready: false, action });
  await assert.rejects(prepareGame({ request, online: () => false }), /internet/);
  await assert.rejects(prepareGame({ request, online: () => true }), /could not be saved/);
  const failed = async action => {
    if (action === "status") return { ready: false };
    throw Error("Quota");
  };
  await assert.rejects(prepareGame({ request: failed, online: () => true }), /Quota/);
});

test("progress labels report verified bytes and do not invent progress", () => {
  assert.deepEqual(progressDetails({ done: 250000, total: 1000000 }),
    { fraction: .25, label: "250 KB / 1.00 MB ready (25%)" });
  assert.equal(progressDetails({ done: 0, total: 0 }), undefined);
  assert.equal(progressDetails({ done: -1, total: 100 }), undefined);
  assert.equal(progressDetails({ done: 130, total: 100 }).fraction, 1);
});

test("a worker stopped mid-download is asked again, while a slow but living one is left alone", async () => {
  const timing = { silence: 600, stalled: 9000 };
  let asked = 0;
  const seen = [];
  const revived = await askWorker(port => {
    asked++;
    port.postMessage({ progress: { done: asked, total: 2 } });
    if (asked === 2) port.postMessage({ result: "saved" });
  }, value => seen.push(value.done), timing);
  assert.equal(revived, "saved");
  assert.deepEqual(seen, [1, 2]);

  asked = 0;
  const slow = await askWorker(port => {
    asked++;
    const pulse = setInterval(() => port.postMessage({ alive: true }), 20);
    setTimeout(() => { clearInterval(pulse); port.postMessage({ result: "slow" }); }, 1300);
  }, null, timing);
  assert.equal(slow, "slow");
  assert.equal(asked, 1);
  await assert.rejects(askWorker(() => {}, null, { silence: 40, stalled: 200 }), /timed out/);
});
