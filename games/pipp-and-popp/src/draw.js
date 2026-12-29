import { fly } from "./physics.js";

function gem(ctx, x, y, count, outer, inner, light, dark, edge) {
  ctx.save();
  ctx.translate(x, y);
  const fill = ctx.createLinearGradient(0, -outer, 0, outer);
  fill.addColorStop(0, light);
  fill.addColorStop(1, dark);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 7;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < count * 2; i++) {
    const angle = Math.PI * i / count;
    const r = i % 2 ? inner : outer;
    ctx.lineTo(r * Math.sin(angle), -r * Math.cos(angle));
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.restore();
}

export function drawItems(ctx, game) {
  for (const [i, star] of game.stars.entries()) {
    if (star.taken) continue;
    ctx.save();
    ctx.translate(star.x, star.y + 5 * Math.sin(game.time * 4 + i));
    ctx.shadowColor = "#ff9900";
    ctx.shadowBlur = 20;
    gem(ctx, 0, 0, 5, 39, 23, "#fff982", "#ff9200", "#ffffda");
    ctx.shadowBlur = 0;
    gem(ctx, 0, 0, 5, 32, 17, "#ffed52", "#ffad06", "#ffce32");
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.ellipse(-5, -17, 3, 8, 0.54, 0, 7);
    ctx.fill();
    ctx.restore();
  }
  for (const spike of game.spikes) {
    ctx.save();
    ctx.translate(spike.x, spike.y);
    ctx.rotate(game.time * 2.7);
    gem(ctx, 0, 0, 11, 55, 35, "#fb628b", "#7b2953", "#502339");
    gem(ctx, 0, 0, 12, 30, 28, "#993457", "#41213c", "#712c52");
    ctx.restore();
  }
}

export function guide(ctx, game) {
  const preview = { ...game.ball };
  ctx.save();
  ctx.shadowColor = "#372341";
  ctx.shadowBlur = 5;
  for (let i = 0; i < 12; i++) {
    fly(preview, game.level, 0.062);
    if (preview.y > 760 || i < 1) continue;
    ctx.globalAlpha = 1 - i * 0.064;
    ctx.fillStyle = "#fffef4";
    ctx.beginPath();
    ctx.arc(preview.x, preview.y, 9 - i * 0.44, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function wind(ctx, game) {
  if (!game.level.wind) return;
  const dir = Math.sign(game.level.wind);
  ctx.save();
  ctx.strokeStyle = "#fff9";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  for (let i = 0; i < 12; i++) {
    const x = 800 + dir * (((game.time * 530 + i * 367) % 1590) - 795);
    const y = 110 + i * 56;
    ctx.beginPath();
    ctx.moveTo(x - dir * 65, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x - dir * 12, y - 9);
    ctx.moveTo(x, y);
    ctx.lineTo(x - dir * 12, y + 9);
    ctx.stroke();
  }
  ctx.restore();
}
