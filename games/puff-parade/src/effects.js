import { familySize } from "./trails.js";
import { oval } from "./hazards.js";

export function reactions(ctx, x, y, symbol, fill) {
  ctx.save();
  ctx.font = "900 68px Arial, sans-serif";
  ctx.lineWidth = 11;
  ctx.strokeStyle = "#4d2b29";
  ctx.lineJoin = "round";
  ctx.textAlign = "center";
  ctx.strokeText(symbol, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(symbol, x, y);
  ctx.restore();
}

export function atmosphere(ctx, game) {
  const { time, saved, index } = game;
  if (index > 0) {
    const light = ctx.createLinearGradient(0, 0, 130, 908);
    const tint = ["#ff8f47", "#916581", "#6e65b2", "#ef854c"][index % 4];
    light.addColorStop(0, tint + "55");
    light.addColorStop(0.8, "#503c5800");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 1672, 941);
  }
  for (let i = 0; i < 15; i++) {
    const x = (i * 627 + time * 70 + 15 * Math.sin(time + i)) % 1770 - 45;
    const y = (i * 419 + time * (46 + 9 * (i % 5))) % 1040 - 70;
    const shade = i % 2 ? "#ffbb3fce" : "#ec6426c4";
    oval(ctx, x, y, 12, 3 + 3 * Math.sin(time * 4 + i), shade, time * 2 + i);
  }
  for (let i = 0; i < 18; i++) {
    const x = 849 + i * 33;
    const y = 705 + (i * 397) % 127 + Math.max(0, i - 13) * 10;
    const twinkle = Math.max(0, Math.sin(time * 3 + i * 53));
    oval(ctx, x, y, twinkle * 7, twinkle * 2, "#ffffffbd");
    oval(ctx, x, y, twinkle * 1.5, twinkle * 7, "#ffffffbd");
  }
  if (saved !== familySize) return;
  for (let i = 0; i < 80; i++) {
    const x = (i * 179) % 1672;
    const y = (i * 43 + game.age * 519) % 950;
    oval(ctx, x, y, 12, 5, ["#ff6477", "#ffca57", "#fff8cc", "#81ffff"][i % 4], i + time * 8);
  }
}
