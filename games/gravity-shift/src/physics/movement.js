import { CEILING, FLOOR, PLAYER_RADIUS, GRAVITY, RUN_SPEED, STEP_SECONDS }
  from "../config.js";
import { landOnPlatforms } from "./platforms.js";

// Integrate velocity first, then position (semi-implicit Euler).
export function movePlayer(game) {
  const oldY = game.y;
  game.x += game.speed * STEP_SECONDS;
  game.velocityY += game.gravity * GRAVITY * STEP_SECONDS;
  game.y += game.velocityY * STEP_SECONDS;
  landOnPlatforms(game, oldY);

  if (game.y > FLOOR - PLAYER_RADIUS) {
    game.y = FLOOR - PLAYER_RADIUS;
    if (game.velocityY > 100 && oldY < FLOOR - PLAYER_RADIUS - 1) {
      land(game, "floor", PLAYER_RADIUS, "#f4ad58");
    }
    game.velocityY = 0;
  }

  if (game.y < CEILING + PLAYER_RADIUS) {
    game.y = CEILING + PLAYER_RADIUS;
    if (game.velocityY < -100 && oldY > CEILING + PLAYER_RADIUS + 1) {
      land(game, "ceiling", -PLAYER_RADIUS, "#73fef0");
    }
    game.velocityY = 0;
  }
}

function land(game, side, offset, color) {
  game.lastLand = game.time;
  game.emit("land", { side });
  game.burst(game.x, game.y + offset, color, 12);
}
