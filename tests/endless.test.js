import { test } from "node:test";
import assert from "node:assert/strict";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { createEndlessLevel } from "../games/gravity-shift/src/level/endless.js";
import {
  certifyObstacle, MIN_GAP, RAIL_TRAVEL_SECONDS, speedAtTime, SPEED_LIMIT,
} from "../games/gravity-shift/src/level/endless-rules.js";
import { verifyEndlessSeed } from "../games/gravity-shift/src/replay/endless-witness.js";
import { Game } from "../games/gravity-shift/src/game.js";
import { RUN_SPEED } from "../games/gravity-shift/src/config.js";

test("the same seed creates the same random course, different seeds differ", () => {
  const first = createEndlessGenerator(42);
  const second = createEndlessGenerator(42);
  const third = createEndlessGenerator(43);
  const collect = generator => Array.from({ length: 20 }, () => generator.next());
  const sequence = collect(first);
  assert.deepEqual(sequence, collect(second));
  assert.notDeepEqual(sequence, collect(third));
});

test("1000 seeds each certify 100 obstacles, including moving gates", () => {
  for (let seed = 0; seed < 1000; seed++) {
    const generator = createEndlessGenerator(seed);
    for (let index = 0; index < 100; index++) {
      const { certificate } = generator.next();
      assert.equal(certificate.passable, true);
      assert.ok(certificate.gap >= MIN_GAP);
    }
  }
});

test("course rejects a gap that cannot guarantee the rail transition", () => {
  const first = { x: MIN_GAP, width: 200, height: 200, side: "bottom", id: 0 };
  const closeness = { x: first.x + first.width + MIN_GAP - 1, width: 200, height: 200, side: "top", id: 1 };
  assert.equal(certifyObstacle(first, closeness).passable, false);
  assert.equal(certifyObstacle(null, { ...first, height: 800 }).passable, false);
  assert.ok(RAIL_TRAVEL_SECONDS < 0.5);
});

test("a run gradually accelerates and never exceeds the speed limit", () => {
  assert.equal(speedAtTime(0), RUN_SPEED);
  assert.ok(speedAtTime(5) > RUN_SPEED);
  assert.equal(speedAtTime(10000), SPEED_LIMIT);
  const game = new Game(() => {}, createEndlessLevel(77));
  game.start();
  for (let step = 0; step < 100; step++) game.step();
  assert.ok(game.speed > RUN_SPEED);
});

test("128 random courses each have a constructive 60-crystal route at the speed cap", () => {
  for (let seed = 0; seed < 128; seed++) {
    const result = verifyEndlessSeed(seed, 60, true);
    assert.equal(result.status, "running", "seed " + seed);
    assert.equal(result.score, 60, "seed " + seed);
    assert.equal(result.speed, SPEED_LIMIT);
    assert.ok(result.maxRetained <= 10);
    assert.ok(result.eventsRetained <= 500);
  }
});

test("one long course stays solvable throughout acceleration and keeps memory bounded", () => {
  const result = verifyEndlessSeed(124905, 180);
  assert.equal(result.status, "running");
  assert.equal(result.score, 180);
  assert.equal(result.speed, SPEED_LIMIT);
  assert.ok(result.maxRetained <= 10);
  assert.ok(result.eventsRetained <= 500);
});
