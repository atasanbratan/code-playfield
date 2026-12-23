import { test } from "node:test";
import assert from "node:assert/strict";
import { Game } from "../games/gravity-shift/src/game.js";
import { STATUS, RESTART_RUN_UP, RUN_SPEED, DOWN, UP } from "../games/gravity-shift/src/config.js";

function runUntilFirstCrash(game) {
  while (game.status === STATUS.RUNNING) game.step();
  return game.events.at(-1);
}

test("retry gives extra distance at the same speed without moving obstacles", () => {
  const initial = new Game();
  initial.start();
  const firstCrash = runUntilFirstCrash(initial);

  initial.input(); // The same action used by touch/Space after a crash.
  assert.equal(initial.status, STATUS.RUNNING);
  assert.equal(initial.x, -RESTART_RUN_UP);
  assert.equal(initial.score, 0);
  assert.equal(initial.gravity, DOWN);

  const retryCrash = runUntilFirstCrash(initial);
  assert.equal(retryCrash.hazard, firstCrash.hazard);
  const extraTime = retryCrash.t - firstCrash.t;
  assert.ok(Math.abs(extraTime - RESTART_RUN_UP / RUN_SPEED) < 1 / 120);
  assert.equal(retryCrash.t, 0.758333);
});

test("keyboard restart clears score, state and velocity before replay", () => {
  const game = new Game();
  game.input();
  game.score = 5;
  game.velocityY = 123;
  game.restart();
  assert.equal(game.x, -RESTART_RUN_UP);
  assert.equal(game.velocityY, 0);
  assert.equal(game.score, 0);
  assert.equal(game.events.length, 0);
  assert.equal(game.status, STATUS.RUNNING);

  game.input();
  assert.equal(game.gravity, UP);
});
