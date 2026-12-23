import { drawSpace } from "./space.js";
import { drawAsteroids, drawImpacts } from "./asteroids.js";
import { drawCockpit } from "./cockpit.js";
import { drawHud } from "./hud.js";

// Lightweight fallback for browsers without WebGL2.
export function createCanvasView(canvas) {
  const context = canvas.getContext("2d", { alpha: false });

  function frame(mission, aim) {
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const pixelWidth = Math.round(width * density);
    const pixelHeight = Math.round(height * density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(density, 0, 0, density, 0, 0);

    drawSpace(context, width, height, aim);
    drawAsteroids(context, mission, aim, width, height);
    drawImpacts(context, mission, aim, width, height);
    drawCockpit(context, width, height, mission);
    drawHud(context, width, height, mission, aim);
  }

  return { frame };
}
