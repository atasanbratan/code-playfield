import { WIDTH } from "../config.js";
import { cutterArms } from "../level/geometry.js";

function bladeTeeth(draw, x, y, angle, radius) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const nx = -dy, ny = dx;
  for (let distance = 48; distance < radius - 15; distance += 24) {
    // Teeth are drawn inside the blade's collision capsule.
    const centerX = x + dx * distance, centerY = y + dy * distance;
    for (const side of [-1, 1]) {
      draw.polygon([
        [centerX + nx * side * 9, centerY + ny * side * 9],
        [centerX + nx * side * 18, centerY + ny * side * 18],
        [centerX + dx * 17 + nx * side * 9, centerY + dy * 17 + ny * side * 9],
      ], "#ffcf83");
    }
  }
}

export function drawCutters(context, draw, { player, cameraX, time, width }) {
  const { glow, polygon, line, gradient } = draw;

  for (const cutter of player.level.cutters) {
    const x = cutter.x - cameraX, y = cutter.y;
    if (x + cutter.radius < -100 || x - cutter.radius > width + 100) continue;

    glow(x, y, cutter.radius * 1.65, "#ff9b39", 0.14);
    context.save();
    context.strokeStyle = "#f5b95e76";
    context.lineWidth = 3;
    context.setLineDash([8, 17]);
    context.beginPath();
    context.arc(x, y, cutter.radius + cutter.bladeWidth, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    for (const arm of cutterArms(cutter, player.time)) {
      const tipX = arm.x - cameraX, tipY = arm.y;
      context.lineCap = "round";
      line(x, y, tipX, tipY, "#152331", cutter.bladeWidth * 2);
      line(x, y, tipX, tipY, "#e7c6a2", cutter.bladeWidth * 1.32);
      line(x, y, tipX, tipY, "#d6733e", cutter.bladeWidth * 0.46);

      bladeTeeth(draw, x, y, arm.angle, cutter.radius);
      const nx = -Math.sin(arm.angle), ny = Math.cos(arm.angle);
      polygon([[tipX + nx * 13, tipY + ny * 13], [tipX - nx * 13, tipY - ny * 13],
        [tipX + Math.cos(arm.angle) * 13, tipY + Math.sin(arm.angle) * 13]],
        "#fff1b3", "#ff9d56", 2);
      glow(tipX, tipY, 54, "#ffc978", 0.32);

      // Motion-driven sparks stay near the rendered rotating tip.
      for (let spark = 0; spark < 3; spark++) {
        const age = (time * (1.1 + spark * 0.14) + spark * 0.31) % 1;
        const trailAngle = arm.angle - cutter.speed * age * 0.28;
        const radius = cutter.radius + 9 + age * 25;
        context.globalAlpha = 1 - age;
        draw.rect(x + Math.cos(trailAngle) * radius, y + Math.sin(trailAngle) * radius,
          4, 4, "#fff0a7");
      }
      context.globalAlpha = 1;
    }
    context.lineCap = "butt";
    context.fillStyle = gradient(x - 40, y - 40, x + 40, y + 40, [
      [0, "#d4c8b8"], [0.45, "#56616b"], [1, "#172430"],
    ]);
    context.beginPath();
    context.arc(x, y, 39, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "#ffb56d";
    context.lineWidth = 4;
    context.stroke();
    glow(x, y, 48, "#ff8f54", 0.23);
  }
}
