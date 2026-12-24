import { STATUS, PLAYER_RADIUS } from "../config.js";
import { hitsObstacle, touchesCrystal } from "./collision.js";
import { hitsCutter } from "./cutters.js";
import { hitsNeedle } from "./needles.js";
import { obstacleAtTime, crystalY } from "../level/geometry.js";

function crash(game, event, details) {
  game.status = STATUS.HIT;
  game.emit(event, details);
  game.burst(game.x, game.y, "#ff604d", 44);
  game.endAt = game.time;
}

export function checkObstacles(game) {
  for (const obstacle of game.level.obstacles) {
    if (game.x < obstacle.x - PLAYER_RADIUS || game.x > obstacle.x + obstacle.width + PLAYER_RADIUS) continue;
    if (!hitsObstacle(game, obstacleAtTime(obstacle, game.time))) continue;
    crash(game, "hit", { hazard: obstacle.id });
    return;
  }
  for (const needle of game.level.needles ?? []) {
    if (!hitsNeedle(game, needle)) continue;
    crash(game, "needle_hit", { needle: needle.id });
    return;
  }
  for (const cutter of game.level.cutters) {
    if (!hitsCutter(game, cutter, game.time)) continue;
    crash(game, "cutter_hit", { cutter: cutter.id });
    return;
  }
}

export function collectCrystals(game) {
  if (game.status === STATUS.HIT) return;

  for (const crystal of game.level.crystals) {
    if (game.collected.has(crystal.id) || !touchesCrystal(game, crystal)) continue;
    game.collected.add(crystal.id);
    game.score++;
    game.emit("gem", { id: crystal.id });
    game.burst(crystal.x, crystalY(crystal, game.time), "#ffe18a", 20);
  }
}

export function checkExit(game) {
  if (game.x < game.level.exitX || game.status !== STATUS.RUNNING) return;

  game.status = STATUS.WON;
  game.emit("win", { score: game.score });
  game.burst(game.x, game.y, "#ffdf85", 45);
  game.endAt = game.time;
}
