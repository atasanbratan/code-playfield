import { RUN_SPEED, STEP_SECONDS, STATUS } from "../config.js";
import { obstacles } from "../level/level-one.js";
import { Game } from "../game.js";

// A deterministic sequence of inputs, useful for tests and gameplay capture.
export const replayFlipSteps = obstacles.map((obstacle) => {
  const flipTime = Math.max(0.065, (obstacle.x - 260) / RUN_SPEED);
  return Math.round(flipTime / STEP_SECONDS);
});

export function runReplay() {
  const game = new Game();
  game.restart();

  for (let step = 0; game.status === STATUS.RUNNING && step < 2000; step++) {
    if (replayFlipSteps.includes(step)) game.input();
    game.step();
  }
  return game;
}

// 60 fps capture uses two of the real 120 Hz physics steps for each frame.
export function createReplayCapture(game, render, canvas) {
  let currentStep = 0;

  return function captureFrame(frameNumber) {
    if (frameNumber === 0) {
      game.restart();
      currentStep = 0;
    }

    const targetStep = frameNumber * 2;
    while (currentStep < targetStep) {
      if (replayFlipSteps.includes(currentStep)) game.input();
      game.step();
      currentStep++;
    }
    render(game, frameNumber / 60);
    return canvas.toDataURL("image/jpeg", 0.94);
  };
}
