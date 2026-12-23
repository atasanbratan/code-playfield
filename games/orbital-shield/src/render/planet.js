import { glow } from "./drawing.js";

export function drawPlanet(ctx, width, height, aim) {
  const radius = width * 0.29;
  const x = width * 0.83 - aim.yaw * width * 0.35;
  const y = height * 0.22 + aim.pitch * height * 0.35;

  glow(ctx, x, y, radius * 1.23, "#76b9ff40");
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.clip();
  const ocean = ctx.createRadialGradient(
    x - radius * 0.36, y - radius * 0.45, radius * 0.12, x, y, radius,
  );
  ocean.addColorStop(0, "#90ccdf");
  ocean.addColorStop(0.42, "#2b789d");
  ocean.addColorStop(0.78, "#13334b");
  ocean.addColorStop(1, "#07121c");
  ctx.fillStyle = ocean;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);

  ctx.globalAlpha = 0.31;
  for (let index = 0; index < 13; index++) {
    const offset = Math.sin(index * 4.7) * radius * 0.6;
    ctx.fillStyle = index % 2 ? "#accad3" : "#386b73";
    ctx.beginPath();
    ctx.ellipse(x + offset, y + (index * 0.14 - 0.8) * radius,
      radius * 0.68, radius * 0.085, -0.35 + index * 0.023, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A dark terminator gives the sphere depth rather than a flat circle.
  const shadow = ctx.createLinearGradient(x - radius, y - radius, x + radius, y + radius);
  shadow.addColorStop(0, "#01051000");
  shadow.addColorStop(0.45, "#0105100c");
  shadow.addColorStop(1, "#010510ed");
  ctx.fillStyle = shadow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.strokeStyle = "#a1d5ee55";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
}
