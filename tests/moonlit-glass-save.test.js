import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, round, choose, restore, save, load } from "../games/moonlit-glass/src/model.js";
import { rotatePane, revealPane } from "../games/moonlit-glass/src/mosaic.js";
test("save retains partial mosaic order, rotations, mistakes, hints, settings, replay and progress", () => {
  let data;
  const storage = { setItem: (_, value) => { data = value; }, getItem: () => data };
  const state = fresh();
  state.started = true;
  state.settings = { larger: true, reduced: true, music: false, glass: false };
  const [a, b] = state.campaign.order;
  choose(state, state.campaign, a, b);
  revealPane(state.campaign, b);
  choose(state, state.campaign, b, b);
  rotatePane(state.campaign, a);
  state.replay = round("tree", true, () => 0.25);
  assert.equal(save(state, storage), true);
  assert.deepEqual(load(storage), state);
  assert.equal(restore({ campaign: { id: "invalid" }, restored: ["bogus", "peacock", "peacock"] })
    .restored.length, 1);
  assert.deepEqual(restore(null), fresh());
});

test("legacy shape saves retain gallery and position; solved window stays solved", () => {
  const old = { started: true, restored: ["peacock", "butterfly"],
    campaign: { id: "swan", order: ["triangle", "diamond", "circle"], solved: false },
    replay: { id: "peacock", order: ["circle", "diamond", "triangle"], solved: true },
    settings: { music: false } };
  const migrated = restore(old);
  assert.deepEqual(migrated.restored, old.restored);
  assert.equal(migrated.campaign.id, "swan");
  assert.equal(migrated.campaign.order.length, 7);
  assert.equal(migrated.campaign.solved, false);
  assert.equal(migrated.replay.solved, true);
  assert.equal(migrated.replay.placed.length, migrated.replay.order.length);
  assert.equal(migrated.settings.music, false);
});
