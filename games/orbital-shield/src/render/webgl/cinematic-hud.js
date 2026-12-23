import { RETICLE_Y } from "../../config.js";
import { drawHud } from "../hud.js";
import { glow, polygon } from "../drawing.js";

export function drawCinematicHud(ctx, width, height, mission, aim) {
  const center = width / 2;
  const y = height * RETICLE_Y;
  const pulse = Math.max(0, 1 - (mission.time - mission.pulseAt) / 0.2);

  // A visual-only pulse; scoring remains in the simulation.
  if (pulse > 0) {
    ctx.save();
    ctx.globalAlpha = pulse;
    const muzzle = height * (height > width ? 0.71 : 0.78);
    const beam = ctx.createLinearGradient(center, muzzle, center, y);
    beam.addColorStop(0, "#ebffff");
    beam.addColorStop(0.35, "#71fff5");
    beam.addColorStop(1, "#4bffc500");
    polygon(ctx, [[center - 9, muzzle], [center, y], [center + 9, muzzle]], beam);
    glow(ctx, center, muzzle, Math.min(width, height) * 0.13, "#a5ffe6c7");
    ctx.restore();
  }

  const vignette = ctx.createRadialGradient(center, height * 0.45, Math.min(width, height) * 0.28,
    center, height * 0.45, Math.max(width, height) * 0.69);
  vignette.addColorStop(0, "#00000000");
  vignette.addColorStop(1, "#00030ab0");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  drawHud(ctx, width, height, mission, aim);
}
