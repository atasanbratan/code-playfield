import { STEP_SECONDS } from "./config.js";

// Rendering may run at any refresh rate; physics always runs at 120 Hz.
export function startLoop(game, render) {
  let previousTime = performance.now();
  let accumulatedSeconds = 0;

  function tick(now) {
    const elapsedSeconds = (now - previousTime) / 1000;
    // Limit catch-up work when a tab was paused or the browser stuttered.
    accumulatedSeconds = Math.min(accumulatedSeconds + elapsedSeconds, 0.1);
    previousTime = now;

    while (accumulatedSeconds >= STEP_SECONDS) {
      game.step();
      accumulatedSeconds -= STEP_SECONDS;
    }
    render(game);
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
