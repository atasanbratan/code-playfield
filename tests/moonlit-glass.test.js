import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { levels, artwork, piece } from "../games/moonlit-glass/src/levels.js";
import { fresh, round, choose, nextRound, restore, save, load } from "../games/moonlit-glass/src/model.js";

test("all twelve windows have exactly three different choices and one fitting shape", async () => {
  assert.equal(levels.length, 12);
  assert.equal(new Set(levels.map(level => level.id)).size, 12);
  const root = "games/moonlit-glass/";
  for (const level of levels) {
    assert.equal(new Set(level.shapes).size, 3);
    assert.equal(level.shapes.filter(shape => shape === level.answer).length, 1);
    assert.ok(level.x >= 0 && level.x + 260 <= 627);
    assert.ok(level.y >= 0 && level.y + 200 <= 627);
    for (const path of [artwork(level, true), artwork(level, false),
      ...level.shapes.map(shape => piece(level, shape))]) {
      const bytes = await readFile(root + path);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    }
  }
});

test("completing every window saves twelve unique paintings; incorrect taps do not penalize", () => {
  const state = fresh();
  for (const level of levels) {
    assert.equal(state.campaign.id, level.id);
    const wrong = level.shapes.find(shape => shape !== level.answer);
    assert.equal(choose(state, state.campaign, wrong), "wrong");
    assert.equal(state.campaign.solved, false);
    assert.equal(choose(state, state.campaign, level.answer), "correct");
    assert.equal(choose(state, state.campaign, level.answer), "ignored");
    assert.ok(state.restored.includes(level.id));
    const next = nextRound(state.campaign);
    if (next) state.campaign = next;
    else assert.equal(level.id, "tree");
  }
  assert.equal(state.restored.length, 12);
  assert.equal(nextRound(state.campaign), null);
});

test("replay shuffles without moving campaign or double-counting restoration", () => {
  const state = fresh();
  choose(state, state.campaign, "circle");
  state.campaign = nextRound(state.campaign);
  const original = structuredClone(state.campaign);
  const replay = round("peacock", true, () => 0);
  assert.notDeepEqual(replay.order, levels[0].shapes);
  state.replay = replay;
  choose(state, replay, "circle");
  assert.deepEqual(state.restored, ["peacock"]);
  assert.deepEqual(state.campaign, original);
});

test("settings, hints, replay, order and completed state survive local save", () => {
  let data;
  const storage = { setItem: (_, value) => { data = value; }, getItem: () => data };
  const state = fresh();
  state.started = true;
  state.settings = { larger: true, reduced: true, music: false, glass: false };
  state.campaign.hinted = true;
  choose(state, state.campaign, "circle");
  state.replay = round("peacock", true, () => 0);
  assert.equal(save(state, storage), true);
  assert.deepEqual(load(storage), state);
  assert.equal(restore({ campaign: { id: "invalid" }, restored: ["bogus", "peacock", "peacock"] })
    .restored.length, 1);
  assert.deepEqual(restore(null), fresh());
});
