import { familySize, home } from "./trails.js";
import { lit, lift, windowSize } from "./game.js";
import { gate, patch, oval, pathY, colors } from "./hazards.js";
import { atmosphere, reactions } from "./effects.js";

async function load(file) {
  const image = new Image();
  image.src = new URL("../art/" + file + ".webp", import.meta.url);
  await image.decode();
  return image;
}

function puff(ctx, atlas, frame, x, y, size, bounce, tilt, squash) {
  const box = atlas.width / 3;
  oval(ctx, x, y, size * 0.36, size * 0.088, "#4a210b72", -0.13);
  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.rotate(tilt);
  ctx.scale(1 + squash * 0.42, 1 - squash);
  ctx.drawImage(atlas, frame % 3 * box, Math.floor(frame / 3) * box, box, box,
    -size / 2, -size * 0.915, size, size);
  ctx.restore();
}

function parade(ctx, atlas, game) {
  const { time, mode, move, babies, waves, cursor } = game;
  const crossing = waves[cursor];
  const hurt = mode === "stumble" ? waves[cursor - 1].ids : [];
  const cue = lit(game);
  const strength = lift(game);
  for (const { x, id } of babies) {
    if (x < -65 || x > home) continue;
    const y = pathY(x);
    const size = 133 - 0.041 * x;
    const stepping = Math.sin(time * 10 + id * 2);
    const ready = cue && crossing.ids.includes(id);
    const sad = hurt.includes(id);
    const jump = move?.call === "jump" && !sad ? strength : 0;
    const duck = move?.call === "duck" && !sad ? strength : 0;
    const bounce = size * (jump * 1.33 + 0.085 * Math.abs(stepping) * (1 - duck));
    const tilt = sad ? Math.sin(time * 42) * 0.08 : stepping * 0.09 + jump * 0.18;
    const frame = sad ? 5 : (id * 3 + 1) % 5;
    puff(ctx, atlas, frame, x, y, size, bounce, tilt, 0.53 * duck - 0.06 * jump);
    if (ready || sad) {
      const color = sad ? "#fff" : colors[crossing.call];
      reactions(ctx, x, y - size - bounce, sad ? "!" : crossing.call === "jump" ? "↑" : "↓", color);
    }
  }
}

export async function renderer(canvas) {
  const [river, atlas] = await Promise.all(["brook", "family"].map(load));
  const ctx = canvas.getContext("2d", { alpha: false });
  return game => {
    ctx.drawImage(river, 0, 0, 1672, 941);
    atmosphere(ctx, game);
    const wave = game.waves[game.cursor];
    const cue = lit(game);
    for (const hazard of game.gates) {
      const active = cue && wave.ids.some(id => Math.abs(game.babies[id].x + 80 - hazard.x) <= windowSize);
      patch(ctx, hazard, active);
    }
    for (const hazard of game.gates) gate(ctx, hazard, game.time);
    const calling = game.mode === "run" && game.move && game.distance - game.move.start < 85;
    const whistle = calling && game.move.call === "jump";
    const t = game.time;
    for (let i = 0; i < Math.min(5, game.saved); i++) {
      const x = 1435 + i * 47;
      const bob = Math.abs(Math.sin(t * 5 + i)) * 9;
      puff(ctx, atlas, (i + 3) % 5, x, 228, 62, bob, 0, 0);
    }
    const bob = Math.sin(5 * t);
    const cheer = game.saved === familySize;
    const jump = cheer ? 51 * Math.abs(bob) : 0;
    puff(ctx, atlas, whistle ? 7 : 6, 1532, 316, 204, jump, bob * 0.045, calling ? 0.1 : bob * 0.035);
    if (calling) reactions(ctx, 1418, 203, whistle ? "♪" : "…", "#fff9ce");
    if (cheer) reactions(ctx, 1405, 170, "♥", "#ff7182");
    parade(ctx, atlas, game);
  };
}
