import { Game } from "../game.js";
import { createEndlessLevel } from "../level/endless.js";
import { SPEED_LIMIT, SPEED_ACCELERATION } from "../level/endless-rules.js";
import { RUN_SPEED } from "../config.js";
import { difficultyAtDistance } from "../level/endless-difficulty.js";

// Follow the generator's constructive safety certificates. A route is never
// guessed, and this proof replay is not enabled during normal game play.
export function verifyEndlessSeed(seed, targetCrystals, atSpeedLimit = false, delayPixels = 0) {
  const game = new Game(() => {}, createEndlessLevel(seed));
  game.start();
  if (atSpeedLimit) game.time = (SPEED_LIMIT - RUN_SPEED) / SPEED_ACCELERATION;

  let nextId = 0;
  let steps = 0;
  let lastTap = null;
  const intervals = [];
  let maxRetained = 0;
  const limit = targetCrystals * 450;

  while (game.status === "running" && game.score < targetCrystals && steps < limit) {
    const certificate = game.level.certificates.find(entry => entry.id === nextId);
    if (certificate && game.x >= certificate.flipX + (nextId ? delayPixels : 0)) {
      if (game.gravity !== certificate.safeGravity) {
        if (lastTap !== null) intervals.push({
          seconds: game.time - lastTap, stage: difficultyAtDistance(game.x).stage,
        });
        lastTap = game.time;
        game.input();
      }
      nextId++;
    }

    game.step();
    steps++;
    maxRetained = Math.max(maxRetained, game.level.segments.length);
  }

  return {
    status: game.status,
    score: game.score,
    speed: game.speed,
    distance: game.x,
    steps,
    maxRetained,
    eventsRetained: game.events.length,
    intervals,
  };
}
