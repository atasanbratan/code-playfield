import { test } from "node:test";
import assert from "node:assert/strict";
import { measurePace } from "../tools/infinity-pace.js";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { certifySection, advanceProof, proofStart } from "../games/gravity-shift/src/level/endless-proof.js";
import { flipGravity } from "../games/gravity-shift/src/physics/flip.js";
import { STEP_SECONDS } from "../games/gravity-shift/src/config.js";

test("both the forced rate and route rate rise as actual timing windows shrink", () => {
  const rows = measurePace(2);
  for (let tier = 1; tier < 5; tier++) {
    assert.ok(rows[tier].minRate > rows[tier - 1].minRate);
    assert.ok(rows[tier].routeRate > rows[tier - 1].routeRate);
    assert.ok(rows[tier].window < rows[tier - 1].window);
    assert.ok(rows[tier].minWidth >= 167);
  }
  const [opening, cap] = rows.slice(5);
  assert.ok(cap.minRate > 70 && cap.minRate > opening.routeRate * 1.45);
  assert.ok(cap.window < opening.window * 0.55);
  assert.ok(cap.p10 < 550 && cap.p90 >= 850);
});

function expertStart(seed) {
  const generator = createEndlessGenerator(seed);
  let player = proofStart();
  let previous;
  while (player.time < 121) {
    const { segment } = generator.next();
    player = certifySection(player, previous, segment);
    previous = segment;
  }
  const sections = [previous];
  while (sections.at(-1).exit.time < player.time + 16) sections.push(generator.next().segment);
  player.level = {};
  for (const list of ["obstacles", "needles", "cutters", "platforms"]) {
    player.level[list] = sections.flatMap(section => section[list]);
  }
  return player;
}

test("no steady tap period from 125 ms to 1.5 s survives 15 s of capped Expert", t => {
  const start = expertStart(42);
  let best = 0;
  let trials = 0;
  for (let period = 15; period <= 180; period++) {
    for (let phase = 0; phase < period; phase++) {
      const player = { ...start };
      let tap = player.frame + phase;
      while (advanceProof(player, tap)) {
        assert.ok(flipGravity(player));
        assert.ok(player.time - start.time < 15);
        tap += period;
      }
      trials++;
      best = Math.max(best, (player.frame - start.frame) * STEP_SECONDS);
    }
  }
  t.diagnostic(trials + " fixed schedules, longest survival " + best.toFixed(3) + " s");
  assert.ok(best < 15);
});
