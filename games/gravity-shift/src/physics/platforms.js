import { DOWN, PLAYER_RADIUS, STEP_SECONDS } from "../config.js";
import { platformY } from "../level/geometry.js";

// Either horizontal face catches a crossing. Compare to the old face too,
// so a descending lift cannot leave a stationary passenger behind.
export function landOnPlatforms(game, oldY) {
  let contact = null;
  for (const platform of game.level.platforms) {
    if (game.x + PLAYER_RADIUS < platform.x || game.x - PLAYER_RADIUS > platform.x + platform.width) continue;
    const down = game.gravity === DOWN;
    const offset = down ? -PLAYER_RADIUS : platform.height + PLAYER_RADIUS;
    const surface = platformY(platform, game.time) + offset;
    const previous = platformY(platform, game.time - STEP_SECONDS) + offset;
    const riding = game.platformContact === platform.id && Math.abs(oldY - previous) < 0.001;
    const crossed = down ? oldY <= previous && game.y >= surface : oldY >= previous && game.y <= surface;
    if (!riding && !crossed) continue;

    game.y = surface;
    game.velocityY = 0;
    contact = platform.id;
    if (game.platformContact !== contact) {
      game.lastLand = game.time;
      game.emit("platform_land", { platform: contact, face: down ? "top" : "bottom" });
      game.burst(game.x, game.y + (down ? PLAYER_RADIUS : -PLAYER_RADIUS), "#adbdff", 28);
    }
    break;
  }
  game.platformContact = contact;
}
