import { lightBoundary, visible } from "./visibility.js";

export function createLighting(width, height) {
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const shade = mask.getContext("2d");
  let lastKey = "", boundary = [];

  return (ctx, game) => {
    const p = game.player, radius = game.flash > 0 ? 118 : 70;
    const key = [game.level, Math.round(p.x), Math.round(p.y), radius].join(":");
    if (key !== lastKey) {
      boundary = lightBoundary(game.grid, p, radius);
      lastKey = key;
    }
    shade.globalCompositeOperation = "source-over";
    shade.clearRect(0, 0, width, height);
    shade.fillStyle = game.level === 2 ? "#100811c5" : "#090c14bf";
    shade.fillRect(0, 0, width, height);
    shade.save();
    shade.beginPath();
    for (const point of boundary) shade.lineTo(point.x, point.y);
    shade.closePath();
    shade.clip();
    shade.globalCompositeOperation = "destination-out";
    const glow = shade.createRadialGradient(p.x, p.y, 4, p.x, p.y, radius);
    glow.addColorStop(0, "#ffffffff");
    glow.addColorStop(.30, "#ffffffef");
    glow.addColorStop(.68, "#ffffff83");
    glow.addColorStop(1, "#ffffff00");
    shade.fillStyle = glow;
    shade.fillRect(0, 0, width, height);
    shade.translate(p.x, p.y);
    shade.rotate(p.angle);
    const beam = shade.createLinearGradient(0, 0, radius, 0);
    beam.addColorStop(0, "#ffffffff");
    beam.addColorStop(.55, "#ffffffbc");
    beam.addColorStop(1, "#ffffff00");
    shade.fillStyle = beam;
    shade.beginPath();
    shade.moveTo(0, -2);
    shade.lineTo(radius, -25);
    shade.lineTo(radius, 25);
    shade.lineTo(0, 2);
    shade.closePath();
    shade.fill();
    shade.restore();
    ctx.drawImage(mask, 0, 0);
    // A warm lamp pool adds color to the cold stone, only inside visible rays.
    ctx.save();
    ctx.beginPath();
    for (const point of boundary) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.clip();
    ctx.globalCompositeOperation = "screen";
    const warmth = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, radius * .77);
    warmth.addColorStop(0, "#ad713d45");
    warmth.addColorStop(.35, "#b7805035");
    warmth.addColorStop(1, "#9d572d00");
    ctx.fillStyle = warmth;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  };
}

export function drawEyes(ctx, game) {
  for (const spider of game.spiders) {
    const distance = Math.hypot(spider.x - game.player.x, spider.y - game.player.y);
    if (distance > 64 || spider.frozen > 0 || !visible(game.grid, game.player, spider)) continue;
    ctx.save();
    ctx.translate(Math.round(spider.x), Math.round(spider.y));
    ctx.rotate(spider.angle);
    ctx.fillStyle = "#ed4e36";
    ctx.fillRect(4, -2, 2, 1);
    ctx.fillRect(4, 1, 2, 1);
    ctx.restore();
  }
}
