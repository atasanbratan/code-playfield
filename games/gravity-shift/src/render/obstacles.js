import { WIDTH } from "../config.js";
import { obstacleAtTime } from "../level/geometry.js";
import { obstacleBounds } from "../physics/collision.js";

export function drawObstacles(draw, { cameraX, player, width: viewportWidth }) {
  const { glow, rect, gradient, polygon, line, text } = draw;

  for (const original of player.level.obstacles) {
    const obstacle = obstacleAtTime(original, player.time);
    const x = obstacle.x - cameraX;
    if (x + obstacle.width < -100 || x > viewportWidth + 100) continue;

    const y = obstacleBounds(obstacle).top;
    const { width, height } = obstacle;
    const onCeiling = obstacle.side === "top";
    glow(x + width * 0.5, y + height * 0.5, 250, "#ff7139", 0.12);
    rect(x, y, width, height, gradient(x, y, x + width, y + height, [
      [0, "#6d332b"], [0.3, "#3d2530"], [0.64, "#281f29"], [1, "#161c26"],
    ]));
    rect(x + 8, y + 8, width - 16, height - 16, "#101e28");
    polygon([
      [x + 12, y + 12], [x + width - 12, y + 12], [x + width - 12, y + 45],
      [x + width - 35, y + 57], [x + 12, y + 57],
    ], "#3c2b2c", "#9f5b47", 2);

    for (let stripeX = x + 15; stripeX < x + width - 20; stripeX += 37) {
      const stripeY = onCeiling ? y + height - 33 : y + 8;
      polygon([
        [stripeX, stripeY], [stripeX + 17, stripeY],
        [stripeX + 31, stripeY + 19], [stripeX + 14, stripeY + 19],
      ], "#d48a49");
    }

    rect(x + 7, onCeiling ? y + height - 5 : y, width - 14, 5, "#ff8454");
    line(x, y, x, y + height, "#8c4b34", 4);
    line(x + width, y, x + width, y + height, "#d87052", 3);
    text("!", x + width / 2, y + height / 2 + 7, 62, 900, "#ff8a57", "center");
    if (original.motion) {
      const stripe = onCeiling ? y + height - 46 : y + 32;
      const extension = (height - original.height) / original.motion.amplitude;
      rect(x + 16, stripe, (width - 32) * extension, 6, "#ffd19c");
      for (let rib = 0; rib < 4; rib++) {
        const ribY = y + height * (0.23 + rib * 0.16);
        rect(x + 7, ribY, 9, 21, "#fbb76f");
        rect(x + width - 16, ribY, 9, 21, "#fbb76f");
      }
      glow(x + width / 2, onCeiling ? y + height : y, 94, "#ffc573", 0.12 + extension * 0.19);
    }
  }
}
