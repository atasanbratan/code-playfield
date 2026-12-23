import { STATUS, EXIT_X } from "../config.js";
import { obstacles, crystals } from "../level/level-one.js";
import { hitsObstacle, touchesCrystal } from "./collision.js";

export function checkObstacles(game) {
  for (const obstacle of obstacles) {
    if (!hitsObstacle(game, obstacle)) continue;

    game.status = STATUS.HIT;
    game.emit("hit", { hazard: obstacle.id });
    game.burst(game.x, game.y, "#ff604d", 44);
    game.endAt = game.time;
    break;
  }
}

export function collectCrystals(game) {
  if (game.status === STATUS.HIT) return;

  for (const crystal of crystals) {
    if (game.collected.has(crystal.id) || !touchesCrystal(game, crystal)) continue;

    game.collected.add(crystal.id);
    game.score++;
    game.emit("gem", { id: crystal.id });
    game.burst(crystal.x, crystal.y, "#ffe18a", 20);
  }
}

export function checkExit(game) {
  if (game.x < EXIT_X || game.status !== STATUS.RUNNING) return;

  game.status = STATUS.WON;
  game.emit("win", { score: game.score });
  game.burst(game.x, game.y, "#ffdf85", 45);
  game.endAt = game.time;
}
