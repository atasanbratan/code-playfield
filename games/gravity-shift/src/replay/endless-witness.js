import { Game } from "../game.js";
import { createEndlessLevel } from "../level/endless.js";
import { SPEED_LIMIT, SPEED_ACCELERATION } from "../level/endless-rules.js";
import { RUN_SPEED } from "../config.js";

// Follow the generator's constructive safety certificates. A route is never
// guessed, and this proof replay is not enabled during normal game play.
export function verifyEndlessSeed(seed, targetCrystals, atSpeedLimit = false) {
  const game = new Game(() => {}, createEndlessLevel(seed));
  game.start();
  if (atSpeedLimit) game.time = (SPEED_LIMIT - RUN_SPEED) / SPEED_ACCELERATION;

  let nextId = 0;
  let steps = 0;
  let maxRetained = 0;
  const limit = targetCrystals * 450;

  while (game.status === "running" && game.score < targetCrystals && steps < limit) {
    const certificate = game.level.certificates.find(entry => entry.id === nextId);
    if (certificate && game.x >= certificate.flipX) {
      if (game.gravity !== certificate.safeGravity) game.input();
      nextId++;
    }

    game.step();
    steps++;
    maxRetained = Math.max(maxRetained, game.level.obstacles.length);
  }

  return {
    status: game.status,
    score: game.score,
    speed: game.speed,
    distance: game.x,
    steps,
    maxRetained,
    eventsRetained: game.events.length,
  };
}
