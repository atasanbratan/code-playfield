import assert from "node:assert/strict";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { verifyEndlessSeed } from "../games/gravity-shift/src/replay/endless-witness.js";
import { WINDOW_STEPS } from "../games/gravity-shift/src/level/endless-rules.js";

function sample(seed) {
  const generator = createEndlessGenerator(seed);
  let rejects = 0;
  let flips = 0;
  let recovery = 0;
  for (let i = 0; i < 100; i++) {
    const { certificate, segment } = generator.next();
    assert.ok(segment.needles.every(needle => needle.height > 0));
    assert.ok(segment.platforms.every(lift => lift.width > 0));
    rejects += certificate.attempts - 1;
    if (certificate.attempts === 10) recovery++;
    for (const gate of certificate.gates) {
      assert.equal(gate.last - gate.first, WINDOW_STEPS);
      flips++;
    }
    if (i === 99) assert.equal(segment.stage, 5);
  }
  // Independently regenerate the course in Game and play all 100 sections.
  const timing = i => ((seed + i * 13) % 21) / 20;
  const result = verifyEndlessSeed(seed, flips, false, timing);
  assert.equal(result.status, "running", "seed " + seed);
  assert.equal(result.score, flips, "seed " + seed);
  return { rejects, flips, recovery };
}

function batch({ offset, workers, total }) {
  const stats = { rejects: 0, flips: 0, recovery: 0 };
  for (let i = offset; i < total; i += workers) {
    // Spread the sample across the uint32 seed space.
    const seed = Math.imul(i + 1, 0x9e3779b1) >>> 0;
    const run = sample(seed);
    for (const key of Object.keys(stats)) stats[key] += run[key];
  }
  return stats;
}

function launch(workerData) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData });
    worker.once("error", reject);
    worker.once("message", resolve);
  });
}

function longRun(seed, atCap) {
  const jitter = i => ((i * 13 + seed) % 21) / 20;
  const { intervals, ...result } = verifyEndlessSeed(seed, 5000, atCap, jitter);
  assert.equal(result.status, "running");
  assert.equal(result.score, 5000);
  assert.equal(result.speed, 720);
  assert.ok(result.maxRetained <= 12 && result.maxPassed < 32 && result.maxCollected < 32);
  console.log({ seed, atCap, ...result });
}

if (isMainThread) {
  const total = Number(process.argv[2] || 2048);
  const workers = 8;
  const batches = Array.from({ length: workers }, (_, offset) => launch({ total, workers, offset }));
  const counts = await Promise.all(batches);
  const sum = key => counts.reduce((total, result) => total + result[key], 0);
  console.log({ total, sections: total * 100, flips: sum("flips"),
    rejects: sum("rejects"), recovery: sum("recovery") });
  for (const seed of [42, 124905, 4294967295]) longRun(seed, seed === 124905);
} else {
  parentPort.postMessage(batch(workerData));
}
