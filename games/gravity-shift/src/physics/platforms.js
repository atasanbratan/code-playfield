import { DOWN, PLAYER_RADIUS } from "../config.js";

// Platforms have solid horizontal faces. They do not block the auto-runner
// sideways. Either face can catch the player when traveling toward it.
export function landOnPlatforms(game, oldY) {
  let contact = null;

  for (const platform of game.level.platforms) {
    if (game.x + PLAYER_RADIUS < platform.x || game.x - PLAYER_RADIUS > platform.x + platform.width) continue;
    const down = game.gravity === DOWN;
    const surfaceY = down ? platform.y - PLAYER_RADIUS : platform.y + platform.height + PLAYER_RADIUS;

    const crossed = down
      ? oldY <= surfaceY && game.y >= surfaceY
      : oldY >= surfaceY && game.y <= surfaceY;
    if (!crossed) continue;

    game.y = surfaceY;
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
