// Run from the repository root with playwright-core installed and npm start.
import { playLive } from "./infinity-live.js";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createEndlessGenerator } from "../games/gravity-shift/src/level/endless-generator.js";
import { tapFrame } from "../games/gravity-shift/src/replay/endless-witness.js";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = process.argv[2] || "http://127.0.0.1:8080/games/gravity-shift/";
const browser = await chromium.launch({ channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
const page = await context.newPage();
const errors = [];
page.on("pageerror", error => errors.push(error.message));
const tap = () => page.touchscreen.tap(540, 235);
const report = () => page.evaluate(() => gameAPI.report());

try {
  // Keep the production loop and its accumulator. Manually supply display
  // timestamps so Chrome's real touch events can target known physics ticks.
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = callback => {
      if (callback.name !== "tick") return raf(callback);
      window.tickGame = callback;
      window.nowGame ??= performance.now();
      return 1;
    };
    crypto.getRandomValues = array => array.fill(42);
    window.touchCount = 0;
    window.addEventListener("pointerdown", event => {
      if (event.target.id === "game" && event.isTrusted && event.pointerType === "touch") window.touchCount++;
    });
  });
  await page.goto(url);
  await page.locator('[data-level="5"]').tap();
  const advance = target => page.evaluate(frame => {
    let count = 0;
    while (Math.round(gameAPI.report().time * 120) < frame) {
      const remaining = frame - Math.round(gameAPI.report().time * 120);
      window.nowGame += Math.min(remaining, 11) * 1000 / 120 + 0.001;
      window.tickGame(window.nowGame);
      if (gameAPI.report().state === "hit" || ++count > 300) break;
    }
  }, target);
  const generator = createEndlessGenerator(42);
  assert.equal((await report()).seed, 42);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator("#rotate-screen").waitFor();
  await page.touchscreen.tap(150, 200);
  assert.equal((await report()).state, "ready");
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator("#rotate-screen").waitFor({ state: "hidden" });
  let taps = 0;
  let frame = 0;
  while (frame < 155 * 120) {
    for (const gate of generator.next().certificate.gates) {
      frame = taps ? tapFrame(gate) : 0;
      await advance(frame);
      assert.equal(Math.round((await report()).time * 120), frame);
      await tap();
      taps++;
      if ([3, 40, 100, 145, 150, 155, 160, 165].includes(taps)) {
        await page.screenshot({ path: "infinity-" + taps + ".png" });
      }
    }
  }
  const live = await playLive(page, generator, tap);
  taps += live.count;
  frame = live.frame;
  const run = await report();
  assert.equal(run.state, "running");
  assert.equal(run.speed, 720);
  assert.equal(run.score, taps - 1);
  assert.equal(await page.evaluate(() => window.touchCount), taps);
  console.log(browser.version(), run.seed, run.time, taps, run.score);
  await advance(frame + 360);
  assert.equal((await report()).state, "hit");
  await tap();
  assert.equal((await report()).x, -160);
  assert.equal((await report()).seed, run.seed);
  await page.keyboard.press("Space");
  assert.equal((await report()).events.at(-1).type, "flip");
  await page.keyboard.press("r");
  assert.equal((await report()).score, 0);
  await context.setOffline(true);
  await page.reload();
  const card = page.locator('[data-level="5"]');
  await card.waitFor();
  assert.match(await card.innerText(), /Best: [1-9]/);
  await card.tap();
  await tap();
  await advance(85);
  assert.equal((await report()).state, "running");
  assert.deepEqual(errors, []);
  console.log("Retry, keyboard, persisted best and offline launch passed.");
} finally {
  await browser.close();
}
