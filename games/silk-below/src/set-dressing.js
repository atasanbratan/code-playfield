import { WIDTH, HEIGHT, TILE, open } from "./maze.js";

function dot(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function pipes(ctx, x, y) {
  dot(ctx, x + 2, y + 2, 12, 4, "#15151b");
  dot(ctx, x + 2, y + 1, 12, 2, "#6c6964");
  dot(ctx, x + 3, y + 3, 10, 1, "#3d4445");
  for (const collar of [4, 10]) dot(ctx, x + collar, y, 2, 6, "#817464");
  dot(ctx, x + 12, y + 2, 2, 8, "#4c4946");
}

function eggs(ctx, x, y, seed) {
  for (let i = 0; i < 5; i++) {
    const px = x + 3 + (seed * 3 + i * 7) % 10;
    const py = y + 3 + (seed * 7 + i * 3) % 10;
    dot(ctx, px - 1, py, 4, 3, "#27232b");
    dot(ctx, px, py - 1, 2, 4, "#746c68");
    dot(ctx, px, py, 1, 1, "#b4a69a");
  }
}

function rubble(ctx, x, y, seed) {
  const px = x + (seed % 7), py = y + 10;
  dot(ctx, px, py, 5, 3, "#131318");
  dot(ctx, px + 1, py - 1, 3, 2, "#67656a");
  dot(ctx, px + 7, py + 1, 2, 1, "#44404a");
}

function grate(ctx, x, y) {
  dot(ctx, x + 3, y + 3, 10, 10, "#0f1218");
  dot(ctx, x + 3, y + 3, 10, 1, "#666361");
  for (let i = 5; i < 13; i += 2) dot(ctx, x + i, y + 4, 1, 8, "#444a4d");
  dot(ctx, x + 3, y + 12, 10, 1, "#333337");
}

function cocoon(ctx, x, y) {
  dot(ctx, x + 5, y + 1, 6, 12, "#2a2631");
  dot(ctx, x + 6, y + 2, 4, 10, "#8b8180");
  dot(ctx, x + 7, y, 2, 14, "#a9a29a");
  for (let i = 3; i < 12; i += 3) dot(ctx, x + 5, y + i, 6, 1, "#504850");
}

export function dress(ctx, grid, level) {
  for (let y = 1; y < HEIGHT - 1; y++) {
    for (let x = 1; x < WIDTH - 1; x++) {
      const seed = (x * 37 + y * 71 + level * 47) % 31;
      const px = x * TILE, py = y * TILE;
      if (!open(grid, x, y)) {
        if (level === 0 && seed % 7 === 1) pipes(ctx, px, py);
        if (level === 1 && seed % 5 === 1) eggs(ctx, px, py, seed);
        if (level === 2 && seed % 6 === 1) cocoon(ctx, px, py);
      } else if (seed === 7 && level === 0) grate(ctx, px, py);
      else if (seed < 3 && !open(grid, x, y + 1)) rubble(ctx, px, py, seed);
      else if (level > 0 && seed === 10 && !open(grid, x - 1, y)) eggs(ctx, px, py, seed);
    }
  }
}
