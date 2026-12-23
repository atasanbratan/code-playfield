import { Game } from "../game.js";
import { FLOOR, CEILING, PLAYER_RADIUS, STATUS } from "../config.js";
import { createReplayCapture, replayFlipSteps, runReplay } from "./replay.js";

// Kept separate from gameplay. Tests can exercise the same browser entry point.
export function createDiagnostics(game, render, canvas) {
  return {
    captureFrame: createReplayCapture(game, render, canvas),
    report() {
      return {
        state: game.status,
        score: game.score,
        level: game.level.id,
        speed: game.speed,
        seed: game.level.seed,
        totalCrystals: game.level.crystals.length,
        time: game.time,
        x: game.x,
        events: game.events,
        flips: replayFlipSteps,
      };
    },
    test: verifySimulation,
  };
}

export function verifySimulation() {
  const perfectRun = runReplay();
  const noInput = new Game();
  noInput.start();
  while (noInput.status === STATUS.RUNNING && noInput.time < 2) noInput.step();

  const reversal = new Game();
  reversal.start();
  reversal.input();
  for (let step = 0; step < 100; step++) reversal.step();
  const firstCeiling = reversal.y === CEILING + PLAYER_RADIUS;
  reversal.input();
  for (let step = 0; step < 100; step++) reversal.step();
  const thenFloor = reversal.y === FLOOR - PLAYER_RADIUS;

  const result = {
    win: perfectRun.status,
    score: perfectRun.score,
    time: perfectRun.time,
    failed: noInput.status,
    failedAt: noInput.events.at(-1),
    firstCeiling,
    thenFloor,
    deterministic: perfectRun.events,
  };
  perfectRun.reset();
  result.reset = perfectRun.x === 0 && perfectRun.score === 0 && perfectRun.status === STATUS.READY;
  return result;
}
