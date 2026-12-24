import { platformY } from "../level/geometry.js";

export function drawPlatforms(context, draw, frame) {
  const { player, cameraX, time } = frame;
  const { rect, roundedRect, glow, gradient, line, polygon } = draw;

  for (const platform of player.level.platforms) {
    const x = platform.x - cameraX;
    const { width, height } = platform;
    const y = platformY(platform, time);
    if (x + width < -100 || x > frame.width + 100) continue;

    const active = player.platformContact === platform.id;
    const energy = 0.5 + 0.5 * Math.sin(time * 4 + platform.id);
    const color = active ? "#e5ecff" : "#9daeff";
    glow(x + width / 2, y + height / 2, width * 0.93, "#667cf9", active ? 0.24 : 0.12);

    roundedRect(x, y, width, height, 10);
    context.fillStyle = gradient(x, y, x, y + height, [
      [0, "#b2c4ff"], [0.18, "#354b87"], [0.51, "#122b44"], [1, "#7998f6"],
    ]);
    context.fill();
    context.strokeStyle = color;
    context.lineWidth = 2;
    context.stroke();

    const spacing = 48;
    for (let step = 22; step < width - 22; step += spacing) {
      rect(x + step, y + 10, 24, 15, "#091824");
      rect(x + step + 4, y + 14, 12, 6, active ? "#e3e7ff" : "#8b9fee");
    }
    context.globalAlpha = 0.4 + energy * 0.6;
    line(x + 7, y + 1, x + width - 7, y + 1, color, 3);
    line(x + 7, y + height - 1, x + width - 7, y + height - 1, color, 3);
    context.globalAlpha = 1;

    if (platform.direction) {
      const color = platform.direction > 0 ? "#ffba69" : "#6cf6ec";
      rect(x + width - 80, y + 3, 74, height - 6, "#091824");
      for (const inset of [26, 59]) {
        draw.chevron(x + width - inset, y + height / 2, 15, platform.direction, color);
      }
    }

    // Thrusters follow the same surface the player lands on.
    for (const side of [0.15, 0.85]) {
      const center = x + width * side;
      const extent = 20 + energy * 22;
      polygon([[center - 12, y + height], [center + 12, y + height],
        [center, y + height + extent]], "#798cf55b");
      polygon([[center - 12, y], [center + 12, y], [center, y - extent]], "#bec5ff38");
    }
  }
}
