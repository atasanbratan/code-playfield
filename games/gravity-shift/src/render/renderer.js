import { CAMERA_PLAYER_X, DOWN, FLIP_ANIMATION_SECONDS, clamp } from "../config.js";
import { createDrawing } from "./drawing.js";
import { drawBackground } from "./background.js";
import { drawRails } from "./rails.js";
import { drawObstacles } from "./obstacles.js";
import { drawCrystals, drawExit } from "./crystals-and-exit.js";
import { drawRunner } from "./runner.js";
import { drawTrails, drawParticles, drawVignette } from "./visual-effects.js";
import { drawHud } from "./hud.js";

// Paint in back-to-front order. Every renderer receives the same frame data.
export function createRenderer(canvas, capture = false) {
  const context = canvas.getContext("2d", { alpha: false });
  const draw = createDrawing(context);

  return function render(player, time = player.time) {
    const frame = {
      player,
      time,
      capture,
      cameraX: player.x - CAMERA_PLAYER_X,
      direction: player.gravity,
      accent: player.gravity === DOWN ? "#ffba69" : "#6cf6ec",
      flipProgress: clamp(1 - (player.time - player.lastFlip) / FLIP_ANIMATION_SECONDS, 0, 1),
    };

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    drawBackground(context, draw, frame);
    drawRails(draw, frame);
    drawObstacles(draw, frame);
    drawCrystals(draw, frame);
    drawExit(context, draw, frame);
    drawTrails(context, frame);
    drawRunner(context, draw, frame);
    drawParticles(context, draw, frame);
    drawVignette(context);
    drawHud(context, draw, frame);
  };
}
