import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { Game } from "../games/gravity-shift/src/game.js";
import { DOWN, UP, FLOOR, CEILING, PLAYER_RADIUS, STATUS }
  from "../games/gravity-shift/src/config.js";
import { runReplay } from "../games/gravity-shift/src/replay/replay.js";
import { verifySimulation } from "../games/gravity-shift/src/replay/diagnostics.js";

test("starts ready on the floor and does not move until input", () => {
  const game = new Game();
  assert.equal(game.status, STATUS.READY);
  assert.equal(game.y, FLOOR - PLAYER_RADIUS);
  game.step();
  assert.equal(game.x, 0);
});

test("flip changes direction, clears vertical speed and honors cooldown", () => {
  const game = new Game();
  game.velocityY = 200;
  game.input();
  assert.equal(game.gravity, UP);
  assert.equal(game.velocityY, 0);
  game.input();
  assert.equal(game.gravity, UP);
  for (let step = 0; step < 15; step++) game.step();
  game.input();
  assert.equal(game.gravity, DOWN);
});

test("no input crashes on the original first obstacle at 0.425 seconds", () => {
  const game = new Game();
  game.restart();
  while (game.status === STATUS.RUNNING) game.step();
  assert.deepEqual(game.events.at(-1), {
    type: "hit", t: 0.425, x: 203.15, y: 1310, hazard: 0,
  });
  game.input();
  assert.equal(game.status, STATUS.RUNNING);
  assert.equal(game.score, 0);
  assert.equal(game.x, 0);
});

test("a full replay collects every crystal exactly once", () => {
  const game = runReplay();
  assert.equal(game.status, STATUS.WON);
  assert.equal(game.score, 12);
  assert.equal(game.collected.size, 12);
  assert.ok(Math.abs(game.time - 14.56666666666648) < 1e-10);
  assert.equal(game.events.length, 37);
});

test("refactor preserves the original complete event trace byte-for-byte", () => {
  const baselineHash = "1a7dc8c9a7caa31c6480e4097e5f795aa91b15ec3fb9f69bb5bb7a0554065734";
  const replayHash = createHash("sha256").update(JSON.stringify(runReplay().events)).digest("hex");
  assert.equal(replayHash, baselineHash);
});

test("rails clamp the player, and reset clears the old run", () => {
  const result = verifySimulation();
  assert.equal(result.firstCeiling, true);
  assert.equal(result.thenFloor, true);
  assert.equal(result.reset, true);
  const game = new Game();
  game.input();
  for (let step = 0; step < 100; step++) game.step();
  assert.equal(game.y, CEILING + PLAYER_RADIUS);
  game.reset();
  assert.equal(game.status, STATUS.READY);
  assert.equal(game.events.length, 0);
});
