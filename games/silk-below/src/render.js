import { makeBackdrop, drawObjects } from "./environment-art.js";
import { drawPlayer } from "./explorer-art.js";
import { drawSpider } from "./spider-art.js";
import { createLighting, drawEyes } from "./lighting.js";
import { threat } from "./game.js";
import { WIDTH, HEIGHT, TILE } from "./maze.js";
import { dust, worldFeedback, screenFeedback } from "./atmosphere.js";

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const worldWidth = WIDTH * TILE, worldHeight = HEIGHT * TILE;
  const lighting = createLighting(worldWidth, worldHeight);
  let backdrop, grid;
  let cameraX = 0, cameraY = 0;
  let zoom = 2.3;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let vignette;
  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = box.width / box.height;
    const width = Math.min(worldWidth * zoom, Math.round(Math.max(240, 240 * ratio)));
    const height = Math.min(worldHeight * zoom, Math.round(width / ratio));
    if (canvas.width === width && canvas.height === height && vignette) return;
    canvas.width = width;
    canvas.height = height;
    vignette = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * .28,
      width / 2, height / 2, Math.max(width, height) * .72);
    vignette.addColorStop(0, "#00000000");
    vignette.addColorStop(1, "#04030960");
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function draw(game) {
    const changed = grid !== game.grid;
    if (changed) {
      grid = game.grid;
      backdrop = makeBackdrop(grid, game.level);
    }
    const danger = Math.max(0, (threat(game) - .48) / .52);
    const targetZoom = reduced.matches ? 2.3 : 2.3 + danger * .22;
    zoom += (targetZoom - zoom) * .06;
    const viewWidth = canvas.width / zoom, viewHeight = canvas.height / zoom;
    const targetX = Math.max(0, Math.min(worldWidth - viewWidth, game.player.x - viewWidth / 2));
    const targetY = Math.max(0, Math.min(worldHeight - viewHeight, game.player.y - viewHeight / 2));
    const snap = changed || Math.hypot(targetX - cameraX, targetY - cameraY) > 60;
    cameraX += (targetX - cameraX) * (snap ? 1 : .2);
    cameraY += (targetY - cameraY) * (snap ? 1 : .2);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-Math.round(cameraX), -Math.round(cameraY));
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(backdrop, 0, 0);
    drawObjects(ctx, game);
    for (const spider of game.spiders) drawSpider(ctx, spider);
    lighting(ctx, game);
    dust(ctx, game, reduced.matches);
    worldFeedback(ctx, game, reduced.matches);
    drawEyes(ctx, game);
    drawPlayer(ctx, game.player, game.grace, game.time);
    ctx.restore();


    ctx.fillStyle = vignette || "#00000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    screenFeedback(ctx, game, canvas.width, canvas.height, danger, reduced.matches);
  }
  return { draw };
}
