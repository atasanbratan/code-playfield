import { CEILING, FLOOR } from "../config.js";
import { crystalY } from "../level/geometry.js";


export function drawCrystals(draw, { cameraX, player, time, width: viewportWidth }) {
  const { glow, polygon } = draw;

  for (const crystal of player.level.crystals) {
    if (player.collected.has(crystal.id)) continue;

    const x = crystal.x - cameraX;
    if (x < -80 || x > viewportWidth + 80) continue;

    // Bobbing is visual only: the pickup collision uses crystal.y.
    const y = crystalY(crystal, time) + (crystal.lift ? 0 : Math.sin(time * 7 + crystal.id) * 6);
    const width = 25 + Math.cos(time * 4 + crystal.id) * 10;
    glow(x, y, 103, "#ffc76f", 0.45);
    polygon([[x, y - 40], [x + width, y], [x, y + 40], [x - width, y]],
      "#ffc86b", "#fff1bb", 3);
    polygon([[x, y - 40], [x, y + 13], [x - width, y]], "#fff0bb");
    polygon([[x, y + 40], [x, y + 13], [x + width, y]], "#d58235");
  }
}

export function drawExit(context, draw, { cameraX, player, width: viewportWidth }) {
  const x = player.level.exitX - cameraX;
  if (x <= -100 || x >= viewportWidth + 100) return;

  context.save();
  context.strokeStyle = "#6ff5ea";
  context.lineWidth = 7;
  context.setLineDash([19, 15]);
  context.strokeRect(x - 10, CEILING + 20, 20, FLOOR - CEILING - 40);
  context.setLineDash([]);
  const middleY = (CEILING + FLOOR) / 2;
  draw.glow(x, middleY, 240, "#6cf6ec", 0.17);
  draw.text("EXIT", x, middleY, 34, 900, "#91fff0", "center");
  context.restore();
}
