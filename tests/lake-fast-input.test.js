import { test } from "node:test";
import assert from "node:assert/strict";
import { createBoardController } from "../games/lake-and-laurel/src/ui/board-controller.js";
import { createRound, hintPair, complete, faceOf } from "../games/lake-and-laurel/src/model/round.js";
import { newState } from "../games/lake-and-laurel/src/model/progress.js";

function fixture(mode) {
  const state = newState(), round = createRound(mode, 21, "auto", 42);
  const celebrated = [], sounds = [];
  let callbacks, finished = 0, saved = 0;
  const ui = {
    dialog: { open: false },
    announce() {},
    createView(_round, handlers) {
      callbacks = handlers;
      return { screen: null, render() {}, celebrate(tiles) { celebrated.push(tiles); } };
    },
  };
  const actions = { save() { saved = round.matched.length; }, finish() { finished++; } };
  const audio = { unlock() {}, play(sound) { sounds.push(sound); } };
  const controller = createBoardController(round, state, actions, audio, ui);
  return { round, state, callbacks, controller, celebrated, sounds, saved: () => saved, finished: () => finished };
}

for (const mode of ["classic", "memory"]) {
  test(mode + ": eight consecutive pairs resolve synchronously without waiting for any animation", () => {
    const f = fixture(mode);
    for (let i = 0; i < 8; i++) {
      const [a, b] = hintPair(f.round);
      f.callbacks.select(a);
      f.callbacks.select(b);
      assert.equal(f.saved(), (i + 1) * 2);
      assert.equal(f.celebrated.length, i + 1);
      f.callbacks.select(a);
      assert.equal(f.round.selected, null);
    }
    assert.ok(complete(f.round));
    assert.equal(f.finished(), 1);
    assert.equal(f.sounds.filter(sound => sound === "match").length, 8);
    f.controller.dispose();
  });
}

test("next touch dismisses mismatch and becomes a new valid selection", () => {
  const f = fixture("memory");
  const first = f.round.order[0], wrong = f.round.order.find(id => faceOf(id) !== faceOf(first));
  f.callbacks.select(first);
  f.callbacks.select(wrong);
  const [a, b] = hintPair(f.round);
  f.callbacks.select(a);
  assert.equal(f.round.selected, a);
  f.callbacks.select(b);
  assert.equal(f.round.matched.length, 2);
  f.controller.dispose();
});

test("hint does not swallow the next tap or score until player selects both cards", () => {
  const f = fixture("memory");
  f.callbacks.hint();
  const [a, b] = hintPair(f.round);
  f.callbacks.select(a);
  assert.equal(f.round.matched.length, 0);
  f.callbacks.select(b);
  assert.equal(f.round.matched.length, 2);
  f.controller.dispose();
});
