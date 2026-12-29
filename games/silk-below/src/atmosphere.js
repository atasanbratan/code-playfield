import { open, tile } from "./maze.js";
import { visible } from "./visibility.js";

const tau = Math.PI * 2;
export function visualTime(game, reduced) {
  return reduced ? 0 : game.time;
}

export function dust(ctx, game, reduced) {
  if (reduced) return;
  const p = game.player;
  const seconds = game.time;
  ctx.save();
  ctx.fillStyle = "#c7b9ab";
  // Deterministic floating motes, lit only near the player, never through walls.
  for (let i = 0; i < 90; i++) {
    const x = (i * 43.7 + seconds * (1 + i % 3)) % 304;
    const y = (i * 61.3 + Math.sin(seconds * .5 + i) * 3 + 240) % 240;
    const cell = tile({ x, y });
    const distance = Math.hypot(x - p.x, y - p.y);
    if (distance > 45 || !open(game.grid, cell.x, cell.y) || !visible(game.grid, p, { x, y })) continue;
    ctx.globalAlpha = (1 - distance / 45) * (.15 + .2 * (1 + Math.sin(seconds * 2 + i)));
    ctx.fillRect(Math.floor(x), Math.floor(y), .7, .7);
  }
  ctx.restore();
}

function ripple(ctx, x, y, elapsed, color, radius) {
  if (elapsed < 0 || elapsed > 1) return;
  ctx.save();
  ctx.globalAlpha = (1 - elapsed) * .85;
  ctx.strokeStyle = color;
  ctx.lineWidth = .65;
  ctx.beginPath();
  ctx.arc(x, y, 2 + radius * elapsed, 0, tau);
  ctx.stroke();
  ctx.restore();
}

export function worldFeedback(ctx, game, reduced) {
  if (reduced) return;
  if (game.flash > 0) {
    ripple(ctx, game.player.x, game.player.y, 1 - game.flash / .6, "#e7d797", 45);
  }
  for (const fuse of game.fuses) {
    if (!fuse.taken || !Number.isFinite(fuse.collectedAt)) continue;
    const elapsed = game.time - fuse.collectedAt;
    ripple(ctx, fuse.x, fuse.y, elapsed, "#eac374", 12);
    if (elapsed < .7) {
      for (let i = 0; i < 6; i++) {
        const a = i * tau / 6;
        ctx.fillStyle = "#f9d88c";
        ctx.globalAlpha = Math.max(0, 1 - elapsed / .7);
        ctx.fillRect(fuse.x + Math.cos(a) * elapsed * 18, fuse.y + Math.sin(a) * elapsed * 18, 1, 1);
      }
      ctx.globalAlpha = 1;
    }
  }
}

export function screenFeedback(ctx, game, width, height, danger, reduced) {
  const hit = game.time - (game.hurtAt ?? -100);
  const pulse = reduced ? 1 : .72 + .28 * Math.sin(game.time * (3 + danger * 4)) ** 2;
  if (danger > 0 || hit < .5) {
    const edge = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * .34,
      width / 2, height / 2, Math.max(width, height) * .7);
    edge.addColorStop(0, "#4b080800");
    edge.addColorStop(1, `rgba(175,19,35,${Math.min(.42, danger * .27 * pulse + Math.max(0, .5 - hit) * .4)})`);
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, width, height);
  }
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(255,217,160,${game.flash * .13})`;
    ctx.fillRect(0, 0, width, height);
  }
}
