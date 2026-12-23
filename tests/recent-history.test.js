import { test } from "node:test";
import assert from "node:assert/strict";
import { readRecent, recordRecent, RECENT_LIMIT } from "../pwa/recent-history.js";

function mockStorage() {
  const records = new Map();
  return {
    getItem: key => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
  };
}

test("recent games move to the front without duplicates, including repeated visits", () => {
  const storage = mockStorage();
  assert.deepEqual(readRecent(storage), []);
  recordRecent("gravity-shift", storage, 100);
  recordRecent("orbital-shield", storage, 200);
  recordRecent("gravity-shift", storage, 300);
  assert.deepEqual(readRecent(storage), [
    { id: "gravity-shift", time: 300 }, { id: "orbital-shield", time: 200 },
  ]);
});

test("history is limited to six distinct games", () => {
  const storage = mockStorage();
  for (let i = 0; i < 12; i++) recordRecent("game-" + i, storage, i);
  const records = readRecent(storage);
  assert.equal(records.length, RECENT_LIMIT);
  assert.equal(records[0].id, "game-11");
  assert.equal(records.at(-1).id, "game-6");
});

test("corrupt, duplicate and invalid history cannot break the hub", () => {
  const storage = mockStorage();
  storage.setItem("code-playfield-recent-games", "not json");
  assert.deepEqual(readRecent(storage), []);
  storage.setItem("code-playfield-recent-games", JSON.stringify([
    null, { id: "../bad", time: 1 }, { id: "one", time: 100 }, { id: "one", time: 12 },
    { id: "two", time: "bad" }, { id: "huge", time: 1e20 },
  ]));
  assert.deepEqual(readRecent(storage), [{ id: "one", time: 100 }]);
});

test("blocked storage does not interrupt a game", () => {
  const storage = {
    getItem() { throw new Error("blocked"); },
    setItem() { throw new Error("blocked"); },
  };
  assert.deepEqual(readRecent(storage), []);
  assert.doesNotThrow(() => recordRecent("gravity-shift", storage));
});
