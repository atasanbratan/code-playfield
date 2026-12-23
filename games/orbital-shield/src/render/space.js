import { gradient, glow, polygon } from "./drawing.js";
import { drawPlanet } from "./planet.js";

const stars = Array.from({ length: 110 }, (_, index) => ({
  x: (index * 0.6180339) % 1,
  y: (index * 0.4142135) % 1,
  size: 0.45 + index % 4 * 0.26,
  color: index % 6 === 0 ? "#93d7f9" : "#d3e2ff",
}));

export function drawSpace(ctx, width, height, aim) {
  ctx.fillStyle = gradient(ctx, 0, 0, width, height, [
    [0, "#040b1c"], [0.55, "#0a2437"], [1, "#2a3c46"],
  ]);
  ctx.fillRect(0, 0, width, height);
  glow(ctx, width * 0.78 - aim.yaw * 45, height * 0.18, width * 0.85, "#385e9166");

  for (const star of stars) {
    const x = ((star.x * width - aim.yaw * width * 0.65) % width + width) % width;
    const y = ((star.y * height + aim.pitch * height * 0.7) % height + height) % height;
    ctx.fillStyle = star.color;
    ctx.fillRect(x, y, star.size, star.size);
  }

  drawPlanet(ctx, width, height, aim);

  const horizon = height * 0.75 + aim.pitch * height * 0.7;
  const ridge = [[0, height]];
  for (let index = 0; index <= 18; index++) {
    const x = index * width / 18;
    const noise = Math.sin(index * 1.71 + aim.yaw * 3) * height * 0.022;
    ridge.push([x, horizon + noise - Math.sin(index * 0.42) * height * 0.055]);
  }
  ridge.push([width, height]);
  polygon(ctx, ridge, gradient(ctx, 0, horizon, 0, height, [
    [0, "#596b72"], [0.24, "#27333f"], [1, "#080d18"],
  ]), "#8296a2", 1);

  // Foreshortened ridges add many surfaces to the foreground.
  for (let index = 0; index < 15; index++) {
    const x = index * width / 14;
    const y = horizon + height * (0.06 + (index % 4) * 0.025);
    polygon(ctx, [[x - width * 0.08, y + 18], [x, y - 9],
      [x + width * 0.13, y + 27], [x + width * 0.04, y + 33]],
      index % 2 ? "#1a2a39" : "#2e3d48", "#50606c", 0.6);
  }

  for (let index = 0; index < 9; index++) {
    const x = index * width / 8;
    const y = horizon + height * (0.018 + (index % 3) * 0.009);
    ctx.fillStyle = "#142736";
    ctx.fillRect(x, y, width * 0.055, height * 0.022);
    ctx.fillStyle = "#9adccb";
    for (let light = 0; light < 3; light++) {
      ctx.fillRect(x + 3 + light * 4, y + 4, 2, 2);
    }
  }
}
