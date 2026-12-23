import { STEP_SECONDS } from "./config.js";

// Rendering may run at any refresh rate; physics always runs at 120 Hz.
export function startLoop(game, render, canAdvance = () => true) {
  let previousTime = performance.now();
  let accumulatedSeconds = 0;

  function tick(now) {
    const elapsedSeconds = (now - previousTime) / 1000;
    accumulatedSeconds = Math.min(accumulatedSeconds + elapsedSeconds, 0.1);
    previousTime = now;
    if (!canAdvance()) accumulatedSeconds = 0;

    while (accumulatedSeconds >= STEP_SECONDS) {
      game.step();
      accumulatedSeconds -= STEP_SECONDS;
    }
    render(game);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
