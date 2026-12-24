import { Game } from "../game.js";
import { createEndlessLevel } from "../level/endless.js";
import { SPEED_LIMIT, SPEED_ACCELERATION } from "../level/endless-rules.js";
import { RUN_SPEED, STATUS, STEP_SECONDS } from "../config.js";
import { difficultyAtDistance } from "../level/endless-difficulty.js";

export function tapFrame(gate, fraction = 0.5) {
  return gate.first + Math.round((gate.last - gate.first) * fraction);
}

// Play the real Game, including collision events, pickups and retirement.
// A fraction of zero picks the earliest input and one picks the latest.
export function verifyEndlessSeed(seed, target, atCap = false, timing = () => 0.5) {
  const startTime = atCap ? (SPEED_LIMIT - RUN_SPEED) / SPEED_ACCELERATION : 0;
  const game = new Game(() => {}, createEndlessLevel(seed, startTime));
  game.start();
  let nextId = 0;
  let index = 0;
  let flips = 0;
  let lastTap = 0;
  const intervals = [];
  let maxRetained = 0;
  let maxPassed = 0;
  let maxCollected = 0;
  let gate;
  let frame;

  while (game.status === STATUS.RUNNING && game.frame < target * 300) {
    if (!gate) {
      const certificate = game.level.certificates.find(entry => entry.id === nextId);
      gate = certificate.gates[index++];
      frame = tapFrame(gate, flips === 0 ? 0 : timing(flips));
      if (index === certificate.gates.length) {
        nextId++;
        index = 0;
      }
    }

    if (game.frame === frame) {
      const stage = difficultyAtDistance(game.x).stage;
      if (flips) intervals.push({ seconds: (frame - lastTap) * STEP_SECONDS, stage });
      game.input();
      flips++;
      lastTap = frame;
    }
    game.step();
    maxRetained = Math.max(maxRetained, game.level.segments.length);
    maxPassed = Math.max(maxPassed, game.passed.size);
    maxCollected = Math.max(maxCollected, game.collected.size);
    if (game.frame === gate.frame) {
      if (game.x !== gate.x || game.y !== gate.y || game.score !== flips) {
        throw new Error("Missed gate at frame " + game.frame + " on seed " + seed);
      }
      if (flips === target) break;
      gate = null;
    }
  }

  return {
    status: game.status, score: game.score, speed: game.speed, distance: game.x,
    steps: game.frame, maxRetained, maxPassed, maxCollected, eventsRetained: game.events.length, intervals,
  };
}
