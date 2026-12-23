import {
  WIDTH, HEIGHT, CAMERA_PLAYER_X, DOWN, FLIP_ANIMATION_SECONDS, clamp,
} from "../config.js";
import { createDrawing } from "./drawing.js";
import { drawBackground } from "./background.js";
import { drawRails } from "./rails.js";
import { drawObstacles } from "./obstacles.js";
import { drawCrystals, drawExit } from "./crystals-and-exit.js";
import { drawPlatforms } from "./platforms.js";
import { drawCutters } from "./cutters.js";
import { drawNeedles } from "./needles.js";
import { drawRunner } from "./runner.js";
import { drawTrails, drawParticles, drawVignette } from "./visual-effects.js";
import { drawHud } from "./hud.js";
import { drawLiveHud } from "./live-hud.js";

const LANDSCAPE_WIDTH = 1920;
const LANDSCAPE_HEIGHT = 1080;
const WORLD_TOP_IN_LANDSCAPE = 420;

// The video capture stays pixel-compatible with the original 9:16 layout.
export function createRenderer(canvas, capture = false) {
  let width = capture ? WIDTH : LANDSCAPE_WIDTH;
  const height = capture ? HEIGHT : LANDSCAPE_HEIGHT;
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: false });
  const draw = createDrawing(context);

  return function render(player, time = player.time) {
    if (!capture) {
      // A wider phone gets more horizontal camera space, not distorted art.
      const aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const nextWidth = Math.max(1, Math.round(height * aspect));
      if (nextWidth !== width) {
        width = nextWidth;
        canvas.width = width;
      }
    }
    const frame = {
      player,
      time,
      capture,
      width,
      height,
      cameraX: player.x - CAMERA_PLAYER_X,
      direction: player.gravity,
      accent: player.gravity === DOWN ? "#ffba69" : "#6cf6ec",
      flipProgress: clamp(1 - (player.time - player.lastFlip) / FLIP_ANIMATION_SECONDS, 0, 1),
    };

    context.setTransform(1, 0, 0, 1, 0, capture ? 0 : -WORLD_TOP_IN_LANDSCAPE);
    context.globalAlpha = 1;
    drawBackground(context, draw, frame);
    drawRails(draw, frame);
    drawObstacles(draw, frame);
    drawPlatforms(context, draw, frame);
    drawCutters(context, draw, frame);
    drawNeedles(draw, frame);
    drawCrystals(draw, frame);
    drawExit(context, draw, frame);
    drawTrails(context, frame);
    drawRunner(context, draw, frame);
    drawParticles(context, draw, frame);

    context.setTransform(1, 0, 0, 1, 0, 0);
    drawVignette(context, frame);
    if (capture) drawHud(context, draw, frame);
    else drawLiveHud(context, draw, frame);
  };
}
