import { test } from "node:test";
import assert from "node:assert/strict";
import { FACE_IDS, pairCount, LEVELS } from "../games/lake-and-laurel/src/model/catalog.js";
import { createRound, select, resolveTurn, complete, hintPair, validRound, faceOf }
  from "../games/lake-and-laurel/src/model/round.js";
import { newState, finishRound, recordDiscovery, restore, openRound, saveState, loadState }
  from "../games/lake-and-laurel/src/model/progress.js";
import { openDaily } from "../games/lake-and-laurel/src/model/daily.js";
function solve(state, round) {
  while (!complete(round)) {
    const [first, second] = hintPair(round);
    if (!round.selected) select(round, first);
    const turn = select(round, second);
    recordDiscovery(state, resolveTurn(round, turn));
  }
}

test("all thirty levels per mode use unique instance ids and an exact partner", () => {
  for (const mode of ["classic", "memory"]) {
    for (let level = 1; level <= LEVELS; level++) {
      const state = newState();
      const round = createRound(mode, level, "auto", level);
      assert.equal(round.order.length, pairCount(level) * 2);
      assert.ok(validRound(round, mode));
      solve(state, round);
      assert.ok(complete(round));
    }
  }
  assert.deepEqual([...new Set(createRound("classic", 1, "auto", 1).order.map(faceOf))].sort(),
    ["butterfly", "lemon", "poppy"]);
});

test("same tile cannot score, mismatches do not remove cards, hint does not score", () => {
  const round = createRound("memory", 1, "auto", 1);
  const first = round.order[0];
  select(round, first);
  assert.equal(select(round, first), null);
  const second = round.order.find(tile => faceOf(tile) !== faceOf(first));
  assert.equal(resolveTurn(round, select(round, second)), null);
  assert.deepEqual(round.matched, []);
  assert.equal(round.selected, null);
  assert.equal(hintPair(round).length, 2);
  assert.deepEqual(round.matched, []);
});

test("independent modes, resume exact order and selection after a reload", () => {
  const state = newState();
  const classic = openRound(state, "classic", 1);
  const memory = openRound(state, "memory", 1);
  select(classic, classic.order[0]);
  let value;
  const storage = { setItem(_key, data) { value = data; }, getItem() { return value; } };
  assert.equal(saveState(state, storage), true);
  const saved = loadState(storage);
  assert.deepEqual(openRound(saved, "classic", 1), classic);
  assert.deepEqual(openRound(saved, "memory", 1), memory);
  openRound(saved, "classic", 2);
  assert.deepEqual(openRound(saved, "classic", 1), classic);
});

test("garden milestones, stars and collection never duplicate on a replay", () => {
  const state = newState();
  for (let level = 1; level <= 5; level++) {
    const round = openRound(state, "classic", level);
    solve(state, round);
    assert.ok(finishRound(state, round));
    assert.equal(finishRound(state, round), null);
  }
  assert.deepEqual(state.rewards, ["roses", "bench", "cat", "fountain"]);
  assert.equal(state.stars, 5);
  const replay = openRound(state, "classic", 5, true);
  solve(state, replay);
  assert.equal(finishRound(state, replay), null);
  assert.equal(state.stars, 5);
  assert.equal(new Set(state.discoveries).size, state.discoveries.length);
  assert.ok(state.discoveries.every(id => FACE_IDS.includes(id)));
});

test("daily board is reproducible and one reward per date survives a replay", () => {
  const state = newState(), date = "2026-12-24";
  const round = openDaily(state, date);
  assert.deepEqual(round.order, openDaily(newState(), date).order);
  solve(state, round);
  assert.ok(finishRound(state, round, date));
  const replay = openDaily(state, date, true);
  solve(state, replay);
  assert.equal(finishRound(state, replay, date), null);
  assert.equal(state.stars, 1);
  assert.equal(restore(state).stars, 1);
});

test("corrupt saved rounds are ignored without breaking settings or progress", () => {
  const state = restore({ classic: { completed: [1, 1, 100], active: { order: [] } },
    settings: { largeText: true, difficulty: "unknown" }, discoveries: ["poppy", "poppy", "bad"] });
  assert.equal(state.classic.active, null);
  assert.deepEqual(state.classic.completed, [1]);
  assert.deepEqual(state.discoveries, ["poppy"]);
  assert.equal(state.settings.largeText, true);
  assert.equal(state.settings.difficulty, "auto");
});
