import { drawItems, guide, wind } from "./draw.js";
import { friends } from "./friends.js";

async function load(name) {
  const image = new Image();
  image.src = new URL("../art/" + name + ".webp", import.meta.url);
  await image.decode();
  return image;
}

function burst(particles, x, y, count) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 140 + Math.random() * 430;
    const color = ["#fffdea", "#ffe058", "#ff7ba0", "#92f6ff"][i % 4];
    particles.push({ x, y, vx: speed * Math.cos(angle), vy: speed * Math.sin(angle), life: 0.65, color });
  }
}

function sparkle(ctx, particles, dt) {
  for (const p of particles) {
    p.life -= dt;
    p.x += dt * p.vx;
    p.y += dt * p.vy;
    p.vy += dt * 690;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0, p.life * 14), 0, Math.PI * 2);
    ctx.fill();
  }
  while (particles.length && particles[0].life <= 0) particles.shift();
}

export async function renderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  const [valley, island, atlas] = await Promise.all(["valley", "island", "puffs"].map(load));
  const particles = [];
  const trail = [];
  return (game, dt) => {
    const { target, mode, ball } = game;
    ctx.drawImage(valley, 0, 0, 1600, 900);
    wind(ctx, game);
    const width = target.width * 1.04;
    ctx.drawImage(island, target.x - width / 2, target.y - width * 0.38, width, width);
    if (mode === "swing") guide(ctx, game);
    drawItems(ctx, game);
    if (dt && (mode === "flight" || mode === "swing")) {
      trail.push({ x: ball.x, y: ball.y, time: game.time });
    }
    while (trail.length && (trail[0].time < game.time - 0.18 || trail[0].time > game.time)) trail.shift();
    if (mode === "swing" || mode === "flight") {
      for (const [i, p] of trail.entries()) {
        ctx.beginPath();
        ctx.fillStyle = "rgba(255,255,255," + (i / trail.length * 0.2) + ")";
        ctx.arc(p.x, p.y, 7 + i / trail.length * 31, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const event of game.events) {
      if (event === "hug") burst(particles, target.x, target.y - 60, 80);
      if (event === "star" || event === "flap") burst(particles, ball.x, ball.y, 22);
    }
    sparkle(ctx, particles, dt);
    friends(ctx, atlas, game);
  };
}
