import { test } from "node:test";
import assert from "node:assert/strict";
import { WIDTH, HEIGHT, START, EXIT, createMaze, path, center, tile, objectives }
  from "../games/silk-below/src/maze.js";
import { newGame, step, threat } from "../games/silk-below/src/game.js";
import { canStand, chase } from "../games/silk-below/src/movement.js";
import { legPose } from "../games/silk-below/src/spider-art.js";

test("100 seeded mazes keep three fuses and the exit reachable; borders are solid", () => {
  for (let seed = 0; seed < 100; seed++) {
    const grid = createMaze(seed);
    for (const target of [...objectives(grid).map(tile), EXIT]) {
      const route = path(grid, START, target);
      assert.ok(route.length > 0);
      for (const point of route) assert.ok(canStand(grid, center(point).x, center(point).y, 3.5));
    }
    for (let x = 0; x < WIDTH; x++) assert.ok(grid[x] && grid[(HEIGHT - 1) * WIDTH + x]);
    for (let y = 0; y < HEIGHT; y++) assert.ok(grid[y * WIDTH] && grid[y * WIDTH + WIDTH - 1]);
  }
});

test("spiders navigate without passing through rock", () => {
  for (let level = 0; level < 3; level++) {
    const game = newGame(level);
    const spider = game.spiders[0];
    const start = { ...spider };
    for (let i = 0; i < 2400; i++) {
      chase(game.grid, spider, game.player, 40, 1 / 120);
      assert.ok(canStand(game.grid, spider.x, spider.y, 3));
    }
    assert.ok(spider.travel > 50);
    assert.notDeepEqual({ x: spider.x, y: spider.y }, { x: start.x, y: start.y });
    assert.ok(threat(game) > .8);
  }
});

test("collect all three fuses, unlock exit and clear each chamber", () => {
  for (let level = 0; level < 3; level++) {
    const game = newGame(level);
    Object.assign(game.player, game.exit);
    step(game, { x: 0, y: 0 }, 1 / 120);
    assert.equal(game.status, "playing");
    for (const fuse of game.fuses) {
      Object.assign(game.player, fuse);
      step(game, { x: 0, y: 0 }, 1 / 120);
      assert.ok(fuse.taken);
      assert.ok(game.events.includes("collect"));
    }
    Object.assign(game.player, game.exit);
    step(game, { x: 0, y: 0 }, 1 / 120);
    assert.equal(game.status, level === 2 ? "won" : "complete");
  }
});

test("flash stuns close spiders and cannot repeat during recharge", () => {
  const game = newGame(0);
  Object.assign(game.spiders[0], game.player);
  step(game, { x: 0, y: 0, flash: true }, 1 / 120);
  assert.equal(game.spiders[0].frozen, 2);
  assert.equal(game.cooldown, 7);
  step(game, { x: 0, y: 0, flash: true }, 1 / 120);
  assert.ok(game.cooldown < 7);
});

test("a stance foot remains approximately fixed in world space while body travels forward", () => {
  const spider = { x: 20, y: 20, angle: 0, travel: 0 };
  const first = legPose(spider, -1, 0);
  spider.x += 2;
  spider.travel += 2;
  const second = legPose(spider, -1, 0);
  assert.ok(Math.abs(first.foot.x - second.foot.x) < .00001);
  assert.equal(first.foot.y, second.foot.y);
});
