import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { levels, artwork, piece } from "../games/moonlit-glass/src/levels.js";
import { fresh, round, choose, nextRound } from "../games/moonlit-glass/src/model.js";
import { design, rotatePane, revealPane } from "../games/moonlit-glass/src/mosaic.js";

test("twelve original artworks and progressive mosaics have unique panes and one exact fit", async () => {
  assert.equal(levels.length, 12);
  assert.equal(new Set(levels.map(level => level.id)).size, 12);
  const root = "games/moonlit-glass/";
  let previous = 0;
  for (const level of levels) {
    const spec = design(level.id);
    const puzzle = round(level.id);
    assert.equal(spec.missing.length + spec.anchors.length, spec.size ** 2);
    assert.deepEqual([...puzzle.order].sort((a, b) => a - b), spec.missing);
    assert.equal(Object.values(puzzle.rotation).filter(angle => angle > 0).length, spec.turned);
    assert.ok(spec.missing.length > previous);
    previous = spec.missing.length;
    for (const path of [artwork(level, true), artwork(level, false),
      ...level.shapes.map(shape => piece(level, shape))]) {
      const bytes = await readFile(root + path);
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
    }
  }
  assert.equal(previous, 21);
});

function solve(state, puzzle) {
  for (const pane of puzzle.order) {
    while (puzzle.rotation[pane]) assert.equal(rotatePane(puzzle, pane), true);
    const expected = puzzle.placed.length + 1 === puzzle.order.length ? "complete" : "correct";
    assert.equal(choose(state, puzzle, pane, pane), expected);
    assert.equal(choose(state, puzzle, pane, pane), "ignored");
  }
}

test("all mosaics are solvable, incorrect places or angles count errors without revealing", () => {
  const state = fresh();
  for (const level of levels) {
    const puzzle = state.campaign;
    assert.equal(puzzle.id, level.id);
    const [a, b] = puzzle.order;
    assert.equal(choose(state, puzzle, a, b), "wrong");
    puzzle.rotation[a] = 1;
    assert.equal(choose(state, puzzle, a, a), "wrong");
    assert.equal(puzzle.mistakes, 2);
    assert.deepEqual(puzzle.placed, []);
    solve(state, puzzle);
    assert.ok(state.restored.includes(level.id));
    const next = nextRound(puzzle);
    if (next) state.campaign = next;
  }
  assert.equal(state.restored.length, 12);
  assert.equal(nextRound(state.campaign), null);
});

test("replay shuffles, hints rotate one pane, and campaign is untouched", () => {
  const state = fresh();
  solve(state, state.campaign);
  state.campaign = nextRound(state.campaign);
  const original = structuredClone(state.campaign);
  const replay = round("peacock", true, () => 0);
  assert.notDeepEqual(replay.order, round("peacock", true, () => 0.99).order);
  state.replay = replay;
  assert.equal(revealPane(replay, replay.order[0]), true);
  assert.equal(replay.hints, 1);
  assert.equal(replay.rotation[replay.order[0]], 0);
  solve(state, replay);
  assert.deepEqual(state.restored, ["peacock"]);
  assert.deepEqual(state.campaign, original);
});
