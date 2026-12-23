import { DOWN } from "../config.js";

export function drawRunner(context, draw, frame) {
  const { player, cameraX, direction, accent, flipProgress } = frame;
  const { glow, gradient, polygon, roundedRect, rect, chevron } = draw;

  const x = player.x - cameraX;
  const y = player.y;
  const targetAngle = player.gravity === DOWN ? 0 : Math.PI;
  const angle = targetAngle - direction * Math.PI * flipProgress;

  context.save();
  context.translate(x, y);
  context.rotate(angle);

  glow(0, 0, 138, accent, 0.42);
  context.strokeStyle = "#192936";
  context.lineWidth = 14;
  context.beginPath();
  context.arc(0, 0, 44, 0, 2 * Math.PI);
  context.stroke();
  context.strokeStyle = "#a2b2b0";
  context.lineWidth = 4;
  context.stroke();

  context.fillStyle = gradient(-40, -36, 40, 40, [
    [0, "#e3e9e7"], [0.28, "#829a9c"], [0.6, "#425761"], [1, "#1e303b"],
  ]);
  context.beginPath();
  context.arc(0, 0, 40, 0, Math.PI * 2);
  context.fill();
  polygon([
    [-39, -24], [-20, -41], [24, -38], [40, -20],
    [36, 22], [16, 36], [-28, 33], [-40, 18],
  ], "#203740", "#bac9c4", 2);

  roundedRect(-31, -22, 62, 37, 10);
  context.fillStyle = "#051d26";
  context.fill();
  context.strokeStyle = "#6d9fa4";
  context.lineWidth = 3;
  context.stroke();

  roundedRect(-20, -8, 40, 10, 4);
  context.fillStyle = accent;
  context.fill();
  rect(-4, -12, 8, 18, "#dfffef");

  roundedRect(-31, 24, 62, 14, 5);
  context.fillStyle = "#72898c";
  context.fill();
  rect(-25, 28, 50, 5, accent);
  polygon([[31, -27], [45, -17], [45, 11], [35, 19]], "#e6ddd0", "#82989c", 2);
  context.restore();

  if (flipProgress > 0) {
    context.globalAlpha = flipProgress * 0.7;
    context.strokeStyle = accent;
    context.lineWidth = 5;
    context.beginPath();
    context.arc(x, y, 53 + (1 - flipProgress) * 96, 0, Math.PI * 2);
    context.stroke();
    context.globalAlpha = 1;
    chevron(x + 96, y, 24, direction, accent);
  }
}
