import assert from "node:assert/strict";
import { tapFrame } from "../games/gravity-shift/src/replay/endless-witness.js";

// Resume at the browser's real display rate. Only translate the origin
// of the timestamps so the accelerated lead-in doesn't skew real time.
export async function playLive(page, generator, tap) {
  const targets = [];
  while (targets.length < 14) {
    for (const gate of generator.next().certificate.gates) targets.push(tapFrame(gate));
  }
  await page.evaluate(() => {
    let last = performance.now();
    window.intervals = [];
    function renderFrame(now) {
      const elapsed = now - last;
      if (elapsed > 0) {
        window.intervals.push(elapsed);
        window.nowGame += elapsed;
        window.tickGame(window.nowGame);
        last = now;
      }
      window.animation = requestAnimationFrame(renderFrame);
    }
    requestAnimationFrame(renderFrame);
  });

  for (const frame of targets) {
    await page.waitForFunction(target => {
      const run = gameAPI.report();
      return run.time * 120 >= target - 3 || run.state === "hit";
    }, frame, { timeout: 5000 });
    assert.equal(await page.evaluate(() => gameAPI.report().state), "running");
    await tap();
  }
  const intervals = await page.evaluate(() => {
    cancelAnimationFrame(window.animation);
    return window.intervals;
  });
  const result = await page.evaluate(() => gameAPI.report());
  assert.equal(result.state, "running");
  const elapsed = intervals.reduce((sum, duration) => sum + duration, 0);
  const fps = Math.round(intervals.length * 1000 / elapsed);
  console.log("Live Chrome", { taps: targets.length, elapsed, fps, score: result.score });
  return { frame: Math.round(result.time * 120), count: targets.length };
}
