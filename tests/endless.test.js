import { test } from "node:test";
import assert from "node:assert/strict";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { createEndlessLevel } from "../games/gravity-shift/src/level/endless.js";
import { buildSection } from "../games/gravity-shift/src/level/endless-shapes.js";
import {
  certifySegment, MIN_GAP, RAIL_TRAVEL_SECONDS, speedAtTime, SPEED_LIMIT, SPEED_ACCELERATION,
} from "../games/gravity-shift/src/level/endless-rules.js";
import { verifyEndlessSeed } from "../games/gravity-shift/src/replay/endless-witness.js";
import { hitsNeedle, needleVertices } from "../games/gravity-shift/src/physics/needles.js";
import { Game } from "../games/gravity-shift/src/game.js";
import { RUN_SPEED, CEILING, FLOOR, PLAYER_RADIUS } from "../games/gravity-shift/src/config.js";

test("the same seed creates the same random course, different seeds differ", () => {
  const collect = seed => Array.from({ length: 20 }, () => seed.next());
  const sequence = collect(createEndlessGenerator(42));
  assert.deepEqual(sequence, collect(createEndlessGenerator(42)));
  assert.notDeepEqual(sequence, collect(createEndlessGenerator(43)));
});

test("1000 seeds each certify 100 mixed sections; every shuffled bag is varied", () => {
  for (let seed = 0; seed < 1000; seed++) {
    const generator = createEndlessGenerator(seed);
    let previous, bag = new Set();
    for (let index = 0; index < 100; index++) {
      const { segment, certificate } = generator.next();
      assert.equal(certificate.passable, true);
      assert.ok(certificate.gap >= MIN_GAP);
      if (previous) assert.notEqual(segment.kind, previous.kind);
      if (index !== 0) bag.add(segment.kind);
      if (index && index % 6 === 0) {
        assert.equal(bag.size, 6);
        bag = new Set();
      }
      previous = segment;
    }
  }
});

test("certificate rejects insufficient gaps, oversized hazards and unsafe rotor envelopes", () => {
  const middle = (min, max) => Math.round((min + max) / 2);
  const first = buildSection(0, "block", MIN_GAP, "bottom", middle);
  const close = buildSection(1, "block", first.end + MIN_GAP - 1, "top", middle);
  assert.equal(certifySegment(first, close).passable, false);
  assert.equal(certifySegment(null, { ...first, obstacles: [{ ...first.obstacles[0], height: 800 }] }).passable, false);
  const rotor = buildSection(1, "rotor", first.end + MIN_GAP, "top", middle);
  assert.equal(certifySegment(first, rotor).passable, true);
  rotor.cutters[0].y = FLOOR - 150;
  assert.equal(certifySegment(first, rotor).passable, false);
  assert.ok(RAIL_TRAVEL_SECONDS < 0.5);
});

test("needle collision uses its real triangular shape and leaves the opposite rail clear", () => {
  const needle = { x: 100, width: 80, height: 245, side: "bottom" };
  const tip = needleVertices(needle)[2];
  assert.equal(hitsNeedle(tip, needle), true);
  assert.equal(hitsNeedle({ x: tip.x, y: CEILING + PLAYER_RADIUS }, needle), false);
  assert.equal(hitsNeedle({ x: tip.x, y: tip.y - PLAYER_RADIUS - 1 }, needle), false);
});

test("speed increases slowly for 121 seconds before stopping at the cap", () => {
  assert.equal(speedAtTime(0), RUN_SPEED);
  assert.equal(speedAtTime(30), RUN_SPEED + 30 * SPEED_ACCELERATION);
  assert.equal((SPEED_LIMIT - RUN_SPEED) / SPEED_ACCELERATION, 121);
  assert.equal(speedAtTime(10000), SPEED_LIMIT);
  const game = new Game(() => {}, createEndlessLevel(77));
  game.start();
  for (let step = 0; step < 100; step++) game.step();
  assert.ok(game.speed > RUN_SPEED);
});

test("128 random mixed courses each have a constructive 60-crystal route at speed cap", () => {
  for (let seed = 0; seed < 128; seed++) {
    const result = verifyEndlessSeed(seed, 60, true);
    assert.equal(result.status, "running", "seed " + seed);
    assert.equal(result.score, 60, "seed " + seed);
    assert.equal(result.speed, SPEED_LIMIT);
    assert.ok(result.maxRetained <= 10);
    assert.ok(result.eventsRetained <= 500);
  }
});

test("one long mixed course stays solvable under acceleration and keeps memory bounded", () => {
  const result = verifyEndlessSeed(124905, 180);
  assert.equal(result.status, "running");
  assert.equal(result.score, 180);
  assert.equal(result.speed, SPEED_LIMIT);
  assert.ok(result.maxRetained <= 10);
  assert.ok(result.eventsRetained <= 500);
});
