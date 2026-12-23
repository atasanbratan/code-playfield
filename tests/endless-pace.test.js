import { test } from "node:test";
import assert from "node:assert/strict";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { difficultyAtDistance } from "../games/gravity-shift/src/level/endless-difficulty.js";
import { MIN_GAP, SPEED_LIMIT, REACTION_MARGIN } from "../games/gravity-shift/src/level/endless-rules.js";
import { verifyEndlessSeed } from "../games/gravity-shift/src/replay/endless-witness.js";

test("every section requires a safe-rail change and the extra spacing shrinks by stage", () => {
  for (let seed = 0; seed < 250; seed++) {
    const generator = createEndlessGenerator(seed);
    let previous = generator.next();
    for (let i = 1; i < 120; i++) {
      const entry = generator.next();
      const difficulty = difficultyAtDistance(previous.segment.end);
      assert.notEqual(entry.segment.side, previous.segment.side);
      assert.notEqual(entry.certificate.safeGravity, previous.certificate.safeGravity);
      assert.ok(entry.certificate.gap >= MIN_GAP + difficulty.extraMin);
      assert.ok(entry.certificate.gap <= MIN_GAP + difficulty.extraMax);
      assert.ok(entry.segment.obstacles.length || entry.segment.needles.length);
      previous = entry;
    }
  }
});

test("real play needs frequent taps and expert sections have substantially less downtime", () => {
  const median = values => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
  for (let seed = 0; seed < 20; seed++) {
    const route = verifyEndlessSeed(seed, 140);
    assert.equal(route.score, 140, "seed " + seed);
    assert.equal(route.status, "running");
    assert.ok(route.intervals.every(entry => entry.seconds < 3), "excess downtime");
    const warm = route.intervals.filter(entry => entry.stage === 1).map(entry => entry.seconds);
    const expert = route.intervals.filter(entry => entry.stage === 5).map(entry => entry.seconds);
    assert.ok(warm.length > 3 && expert.length > 20);
    assert.ok(median(expert) < 1.55 && median(expert) < median(warm) * 0.75);
  }
});

test("32 full expert routes have a 160ms late-flip allowance at maximum speed", () => {
  for (let seed = 0; seed < 32; seed++) {
    const run = verifyEndlessSeed(seed, 100, true, SPEED_LIMIT * REACTION_MARGIN);
    assert.equal(run.status, "running", "seed " + seed);
    assert.equal(run.score, 100, "seed " + seed);
  }
});
