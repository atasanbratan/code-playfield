import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDTH, HEIGHT, TILE, center } from "../games/silk-below/src/maze.js";
import { visible, lightBoundary } from "../games/silk-below/src/visibility.js";

test("light and warning eyes cannot pass through solid rock", () => {
  const grid = Array(WIDTH * HEIGHT).fill(0);
  for (let y = 0; y < HEIGHT; y++) grid[y * WIDTH + 3] = 1;
  const origin = center({ x: 1, y: 2 });
  assert.equal(visible(grid, origin, center({ x: 2, y: 2 })), true);
  assert.equal(visible(grid, origin, center({ x: 5, y: 2 })), false);
  const boundary = lightBoundary(grid, origin, 70);
  assert.equal(boundary.length, 128);
  assert.ok(boundary[0].x < 3 * TILE + 4);
  assert.ok(boundary.every(point => Number.isFinite(point.x) && Number.isFinite(point.y)));
});
