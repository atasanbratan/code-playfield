import { test } from "node:test";
import assert from "node:assert/strict";
import { obstacleBounds, hitsObstacle, touchesCrystal }
  from "../games/gravity-shift/src/physics/collision.js";
import { FLOOR, CEILING, PLAYER_RADIUS } from "../games/gravity-shift/src/config.js";
import { obstacles, crystals } from "../games/gravity-shift/src/level/level-one.js";

test("collision uses the exact rendered rectangle", () => {
  const obstacle = obstacles[0];
  const bounds = obstacleBounds(obstacle);
  assert.equal(bounds.top, FLOOR - obstacle.height);
  assert.equal(bounds.bottom, FLOOR);
  assert.equal(hitsObstacle({ x: bounds.left - PLAYER_RADIUS - 1, y: FLOOR - 50 }, obstacle), false);
  assert.equal(hitsObstacle({ x: bounds.left - PLAYER_RADIUS + 1, y: FLOOR - 50 }, obstacle), true);
});

test("ceiling and floor obstacles alternate", () => {
  assert.equal(obstacles.length, 12);
  assert.equal(crystals.length, 12);
  for (const obstacle of obstacles) {
    assert.equal(obstacle.side, obstacle.id % 2 ? "top" : "bottom");
    const bounds = obstacleBounds(obstacle);
    if (obstacle.side === "top") assert.equal(bounds.top, CEILING);
    else assert.equal(bounds.bottom, FLOOR);
  }
});

test("gem hit detection uses the world position, not animation", () => {
  const crystal = crystals[0];
  assert.equal(touchesCrystal({ x: crystal.x, y: crystal.y }, crystal), true);
  assert.equal(touchesCrystal({ x: crystal.x + 100, y: crystal.y }, crystal), false);
});
