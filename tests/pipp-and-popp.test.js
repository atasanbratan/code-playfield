import { test } from "node:test";
import assert from "node:assert/strict";
import { action, createGame, tick } from "../games/pipp-and-popp/src/game.js";
import { levels } from "../games/pipp-and-popp/src/levels.js";
import { lands, radius } from "../games/pipp-and-popp/src/physics.js";
import { load, nextLevel } from "../games/pipp-and-popp/src/progress.js";

function advance(game, frames) {
  for (let i = 0; i < frames; i++) tick(game);
}

test("every crossing has a three-star solution from a fresh swing", () => {
  const jumps = [[105], [122], [105], [497], [120, 98], [99, 60], [903], [123]];
  assert.equal(levels.length, jumps.length);
  for (const [index, [release, flap]] of jumps.entries()) {
    const game = createGame(index);
    advance(game, release);
    action(game);
    if (flap) {
      advance(game, flap);
      action(game);
    }
    advance(game, 460);
    assert.equal(game.mode, "won", game.level.name);
    assert.equal(game.score, 3, game.level.name);
    assert.equal(game.hearts, 3);
    assert.equal(game.events.filter(name => name === "star").length, 3);
    const snapshot = structuredClone(game);
    tick(game);
    assert.deepEqual(game, snapshot);
  }
});

test("only one flap per flight, restored after a missed jump", () => {
  const game = createGame();
  action(game);
  const initial = game.ball.vy;
  action(game);
  assert.ok(game.ball.vy < initial);
  const boosted = game.ball.vy;
  action(game);
  assert.equal(game.ball.vy, boosted);
  advance(game, 300);
  assert.equal(game.mode, "swing");
  assert.equal(game.hearts, 2);
  assert.equal(game.flap, true);
  assert.equal(game.score, 0);
});

test("a thorn costs a single heart, and a last miss ends the level", () => {
  const game = createGame(3, 1);
  game.ball = { ...game.spikes[0], vx: 0, vy: 0 };
  action(game);
  tick(game);
  assert.equal(game.mode, "miss");
  assert.equal(game.hearts, 0);
  advance(game, 180);
  assert.equal(game.mode, "lost");
  assert.equal(game.hearts, 0);
});

test("moving island catches only a crossing from above, within its interpolated edges", () => {
  const previous = { x: 120, y: 300, width: 50 };
  const target = { x: 160, y: 290, width: 50 };
  const before = { x: 115, y: 295 - radius };
  const after = { ...before };
  assert.ok(lands(after, before, target, previous));
  assert.ok(!lands(after, before, previous, target));
  assert.ok(!lands({ ...after, x: 113 }, before, target, previous));
});

test("next level follows saved stars including a zero-star landing", () => {
  const progress = load();
  assert.equal(nextLevel(progress), 0);
  progress.scores[0] = 0;
  assert.equal(nextLevel(progress), 1);
  progress.scores.fill(3);
  assert.equal(nextLevel(progress), levels.length - 1);
});
