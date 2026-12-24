import { test } from "node:test";
import assert from "node:assert/strict";
import { planSection } from "../games/gravity-shift/src/level/endless-plan.js";
import { createEndlessGenerator, recoveryTier } from "../games/gravity-shift/src/level/endless-generator.js";
import { createEndlessLevel } from "../games/gravity-shift/src/level/endless.js";
import { certifySection, proofStart } from "../games/gravity-shift/src/level/endless-proof.js";
import { speedAtTime, SPEED_LIMIT, travelSteps } from "../games/gravity-shift/src/level/endless-rules.js";
import { verifyEndlessSeed } from "../games/gravity-shift/src/replay/endless-witness.js";
import { hitsNeedle, needleVertices } from "../games/gravity-shift/src/physics/needles.js";
import { Game } from "../games/gravity-shift/src/game.js";
import { RUN_SPEED, CEILING, FLOOR, PLAYER_RADIUS, RESTART_RUN_UP } from "../games/gravity-shift/src/config.js";

test("course and rejected candidates are reproducible for a seed", () => {
  function sample(seed) {
    const generator = createEndlessGenerator(seed);
    return Array.from({ length: 85 }, () => generator.next());
  }
  const entries = sample(42);
  assert.deepEqual(entries, sample(42));
  assert.notDeepEqual(entries[0], sample(43)[0]);
  assert.ok(entries.some(entry => entry.certificate.attempts > 1));
  const expert = entries.filter(entry => entry.segment.stage === 5);
  assert.ok(expert.some(entry => entry.segment.gates.length === 4));
  assert.ok(expert.some(entry => entry.segment.kind === "drop"));
  assert.ok(expert.some(entry => entry.segment.cutters.length));
});

test("reject a blocked gate, insufficient margin, cooldown or dangerous previous tail", () => {
  const generator = createEndlessGenerator(42);
  const first = generator.next().segment;
  const second = generator.next().segment;
  const start = proofStart();
  const exit = certifySection(start, null, first);
  assert.ok(certifySection(exit, first, second));
  assert.equal(certifySection({ ...start, lastFlip: 0 }, null, first), null);
  const narrow = structuredClone(first);
  narrow.gates[0].last--;
  assert.equal(certifySection(start, null, narrow), null);
  const blocked = structuredClone(second);
  blocked.obstacles[0].height = FLOOR - CEILING;
  assert.equal(certifySection(exit, first, blocked), null);
  first.obstacles[0].width += 700;
  assert.equal(certifySection(exit, first, second), null);
});

test("recovery fits the widest front at starting speed and after the previous gate", () => {
  const widest = (minimum, maximum) => maximum;
  const start = proofStart();
  const first = planSection(0, "block", recoveryTier, start, widest);
  const exit = certifySection(start, null, first);
  assert.ok(exit);
  const second = planSection(1, "block", recoveryTier, exit, widest);
  assert.ok(certifySection(exit, first, second));
});

test("needle collision uses its real triangular shape", () => {
  const needle = { x: 100, width: 80, height: 245, side: "bottom" };
  const tip = needleVertices(needle)[2];
  assert.equal(hitsNeedle(tip, needle), true);
  assert.equal(hitsNeedle({ x: tip.x, y: CEILING + PLAYER_RADIUS }, needle), false);
  assert.equal(hitsNeedle({ x: tip.x, y: tip.y - PLAYER_RADIUS - 1 }, needle), false);
});

test("gradual acceleration, 121 second cap and crossing time are unchanged", () => {
  assert.equal(speedAtTime(0), RUN_SPEED);
  assert.equal(speedAtTime(30), RUN_SPEED + 60);
  assert.equal(speedAtTime(120), SPEED_LIMIT - 2);
  assert.equal(speedAtTime(121), SPEED_LIMIT);
  assert.equal(speedAtTime(10000), SPEED_LIMIT);
  assert.equal(travelSteps(FLOOR - CEILING - PLAYER_RADIUS * 2), 56);
});

test("retry preserves the seed, extra approach, phase and the complete route", () => {
  const game = new Game(() => {}, createEndlessLevel(17));
  const initial = game.level.segments;
  game.restart();
  assert.equal(game.x, -RESTART_RUN_UP);
  while (game.frame < 0) game.step();
  assert.equal(game.x, 0);
  assert.equal(game.time, 0);
  assert.deepEqual(game.level.segments, initial);
  game.input();
  while (game.frame < initial[0].exit.frame) game.step();
  assert.equal(game.score, 1);
});

test("early, late and interleaved timing pass real play and keep storage bounded", () => {
  for (let seed = 0; seed < 12; seed++) {
    const timing = [() => 0, () => 1, i => i % 2, i => (i * 17 % 21) / 20][seed % 4];
    const result = verifyEndlessSeed(seed, 220, seed >= 6, timing);
    assert.equal(result.status, "running");
    assert.equal(result.score, 220);
    assert.equal(result.speed, SPEED_LIMIT);
    assert.ok(result.maxRetained <= 12 && result.maxPassed < 32 && result.maxCollected < 32);
    assert.equal(result.eventsRetained, 500);
  }
});
