import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, step } from "../games/silk-below/src/game.js";
import { path, tile, center } from "../games/silk-below/src/maze.js";
import { distance } from "../games/silk-below/src/movement.js";

function playChamber(level, lives, order) {
  const game = newGame(level, lives);
  let waypoint = null;
  let previousGoal = null;
  for (let i = 0; i < 120 * 90 && game.status === "playing"; i++) {
    const target = game.fuses[order.find(id => !game.fuses[id].taken)] ?? game.exit;
    if (previousGoal !== target || !waypoint || distance(game.player, waypoint) < .45 ||
        game.events.includes("hurt")) {
      const route = path(game.grid, tile(game.player), tile(target));
      waypoint = route.length > 1 ? center(route[1]) : target;
      previousGoal = target;
    }
    const dx = waypoint.x - game.player.x;
    const dy = waypoint.y - game.player.y;
    const scale = Math.max(.4583, Math.hypot(dx, dy));
    const flash = game.cooldown === 0 && game.spiders.some(s => distance(s, game.player) < 45);
    step(game, { x: dx / scale, y: dy / scale, flash }, 1 / 120);
  }
  return game;
}

test("actual fixed-step player route survives all three depths without teleporting", () => {
  let lives = 3;
  const orders = [[0, 1, 2], [2, 1, 0], [0, 1, 2]];
  for (let level = 0; level < orders.length; level++) {
    const game = playChamber(level, lives, orders[level]);
    assert.equal(game.status, level === 2 ? "won" : "complete");
    assert.ok(game.fuses.every(fuse => fuse.taken));
    assert.ok(game.lives > 0);
    assert.ok(game.player.travel > 100);
    lives = game.lives;
  }
  assert.ok(lives >= 1);
});
