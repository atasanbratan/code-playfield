import { WIDTH, HEIGHT, TILE, open } from "./maze.js";
import { dress } from "./set-dressing.js";

function pixel(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
}

function web(ctx, x, y, large) {
  const size = large ? 14 : 8;
  ctx.strokeStyle = "#77717c";
  ctx.lineWidth = .6;
  ctx.beginPath();
  for (let n = 0; n <= 4; n++) {
    const angle = n * Math.PI / 8;
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * size, y + Math.sin(angle) * size);
  }
  for (const radius of [size * .38, size * .72, size]) {
    ctx.moveTo(x + radius, y);
    ctx.arc(x, y, radius, 0, Math.PI / 2);
  }
  ctx.stroke();
}

function wall(ctx, x, y, tint, seed) {
  pixel(ctx, x, y, 16, 16, "#100e15");
  pixel(ctx, x, y, 16, 12, tint);
  pixel(ctx, x, y, 16, 1, "#6b6267");
  pixel(ctx, x, y + 5, 16, 1, "#18151d");
  pixel(ctx, x + 5 + seed % 5, y + 1, 1, 4, "#1c1720");
  pixel(ctx, x + seed % 8, y + 6, 1, 5, "#17151c");
  pixel(ctx, x, y + 11, 16, 1, "#0c0c13");
  pixel(ctx, x, y + 12, 16, 1, "#302631");
  pixel(ctx, x, y + 13, 16, 2, "#19151e");
  pixel(ctx, x + 2, y + 2, 3, 1, "#514b51");
  pixel(ctx, x + 9, y + 8, 4, 1, "#49454c");
  if (seed % 4 === 0) pixel(ctx, x + 2, y + 2, 4, 1, "#50454e");
}

function floor(ctx, x, y, n, nearWall, level) {
  const colors = [["#303138", "#28292e"], ["#283a38", "#24312f"], ["#39292f", "#30242b"]][level];
  pixel(ctx, x, y, 16, 16, colors[n % 2]);
  pixel(ctx, x + 1, y + 1, 14, 1, "#4c4b4e");
  pixel(ctx, x + 15, y + 2, 1, 13, "#15151a");
  pixel(ctx, x, y, 16, 1, "#1b1b20");
  pixel(ctx, x + n, y + n * 3 % 13, 2, 1, "#4a4146");
  pixel(ctx, x + n * 5 % 14, y + 12, 2, 1, "#15151e");
  if (n === 2) {
    pixel(ctx, x + 2, y + 5, 9, 1, "#69434a");
    pixel(ctx, x + 7, y + 6, 1, 4, "#69434a");
  }
  if (nearWall && (n === 7 || (level > 0 && n === 3))) web(ctx, x, y, level > 0);
}

export function makeBackdrop(grid, level) {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH * TILE;
  canvas.height = HEIGHT * TILE;
  const ctx = canvas.getContext("2d");
  const tint = ["#45434b", "#415350", "#53373d"][level];
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const px = x * TILE, py = y * TILE, n = (x * 13 + y * 29 + level * 71) % 11;
      if (grid[y * WIDTH + x]) wall(ctx, px, py, tint, n);
      else floor(ctx, px, py, n, !open(grid, x - 1, y) || !open(grid, x, y - 1), level);
    }
  }
  dress(ctx, grid, level);
  return canvas;
}

export function drawObjects(ctx, game) {
  const { exit, time } = game;
  const unlocked = game.fuses.every(fuse => fuse.taken);
  pixel(ctx, exit.x - 7, exit.y - 8, 14, 16, "#161319");
  pixel(ctx, exit.x - 6, exit.y - 7, 12, 14, "#6a6763");
  pixel(ctx, exit.x - 5, exit.y - 6, 10, 12, unlocked ? "#27524e" : "#572b37");
  for (let i = 0; i < 4; i++) pixel(ctx, exit.x - 5 + i * 3, exit.y - 5, 1, 10, "#170f18");
  pixel(ctx, exit.x - 3, exit.y - 8, 6, 2, unlocked ? "#8ef2c7" : "#e96b57");
  for (const fuse of game.fuses.filter(fuse => !fuse.taken)) {
    const offset = Math.sin(time * 3) > 0 ? 1 : 0;
    const y = fuse.y - 4 - offset;
    pixel(ctx, fuse.x - 4, y, 8, 8, "#221b18");
    pixel(ctx, fuse.x - 3, y + 1, 6, 6, "#cc8651");
    pixel(ctx, fuse.x - 2, y + 2, 4, 4, "#ffe099");
    pixel(ctx, fuse.x - 1, y + 2, 2, 4, "#fff6c4");
  }
}
