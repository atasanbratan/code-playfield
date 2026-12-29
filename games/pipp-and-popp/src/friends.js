import { anchor } from "./physics.js";

function tether(ctx, ball) {
  const { x, y } = anchor;
  const angle = Math.atan2(ball.y - y, ball.x - x);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const length = Math.hypot(ball.x - x, ball.y - y) - 40;
  const gloss = ctx.createLinearGradient(0, -10, 0, 10);
  gloss.addColorStop(0, "#fedcaf");
  gloss.addColorStop(0.4, "#ff9485");
  gloss.addColorStop(1, "#ba4359");
  ctx.fillStyle = gloss;
  ctx.fillRect(0, -10, length, 20);
  ctx.fillStyle = "#ffe295";
  ctx.transform(1, 0, -0.5, 1, 0, 0);
  for (let i = 8; i < length - 10; i += 35) ctx.fillRect(i, -10, 14, 20);
  ctx.fillStyle = "#fff9";
  ctx.fillRect(0, -7, length, 3);
  ctx.restore();
}

function puff(ctx, atlas, frame, x, y, size, angle) {
  const w = atlas.width / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.drawImage(atlas, frame % 2 * w, Math.floor(frame / 2) * w, w, w, -size / 2, -size / 2, size, size);
  ctx.restore();
}

export function friends(ctx, atlas, game) {
  const { ball, target, mode, age } = game;
  const happy = mode === "hug" || mode === "won";
  const miss = mode === "miss" || mode === "lost";
  const pulling = mode === "swing";
  if (pulling) tether(ctx, ball);
  const t = happy ? Math.min(1, age / 0.71) : 0;
  const hop = Math.sin(Math.PI * t);
  const bounce = happy && t === 1 ? 15 * Math.abs(Math.sin(age * 10)) : 0;
  const px = 276 + (target.x - 330) * t;
  const py = 185 + (target.y - 248) * t - 218 * hop - bounce;
  const size = 211 - 33 * t + (pulling ? 4 * Math.sin(age * 6) : 0);
  puff(ctx, atlas, happy ? 2 : 0, px, py, size, hop * 0.5);
  const worried = miss || (mode === "flight" && ball.vy > 420 && ball.y > target.y);
  const turn = Math.atan2(ball.y - anchor.y, ball.x - anchor.x) - 0.37;
  const tilt = pulling ? turn : Math.atan2(ball.vy, ball.vx) * 0.38 + 0.32;
  puff(ctx, atlas, worried ? 3 : 1, ball.x, ball.y - bounce, 192, happy ? -0.12 : tilt);
  if (happy && t === 1) {
    ctx.font = "bold 65px sans-serif";
    ctx.fillStyle = "#ff4672";
    ctx.strokeStyle = "#fff4dc";
    ctx.lineWidth = 6;
    ctx.strokeText("♥", target.x - 25, target.y - 168 - bounce);
    ctx.fillText("♥", target.x - 25, target.y - 168 - bounce);
  }
}
