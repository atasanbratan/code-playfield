import { MISSION_SECONDS, RETICLE_Y, SHIELD_MAX } from "../config.js";
import { label } from "./drawing.js";
import { aimedAt } from "../world/projection.js";

export function drawHud(ctx, width, height, mission, aim) {
  const margin = Math.max(16, width * 0.04);
  const locked = mission.asteroids.some(asteroid => aimedAt(asteroid, aim));
  const centerX = width / 2, centerY = height * RETICLE_Y;
  const color = locked ? "#b9ffcb" : "#8ad5e2";

  ctx.fillStyle = "#041621b5";
  ctx.fillRect(margin, 24, width - margin * 2, 73);
  label(ctx, "ORBITAL SHIELD", margin + 10, 45, 11, "#a0c0d2");
  label(ctx, "WAVE " + mission.wave + "/3", margin + 10, 72, 18, "#def8ff");
  label(ctx, Math.ceil(Math.max(0, MISSION_SECONDS - mission.time)) + " s",
    width - margin - 10, 45, 17, "#def8ff", "right");
  label(ctx, String(mission.score).padStart(4, "0"), width - margin - 10, 76, 24, "#fbd89b", "right");

  for (let index = 0; index < SHIELD_MAX; index++) {
    ctx.fillStyle = index < mission.shield ? "#62ece0" : "#2a4757";
    ctx.fillRect(margin + 10 + index * 14, 82, 10, 6);
  }

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(centerX, centerY, locked ? 22 : 17, 0, Math.PI * 2);
  ctx.stroke();

  for (let index = 0; index < 4; index++) {
    const angle = index * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(centerX + Math.cos(angle) * 25, centerY + Math.sin(angle) * 25);
    ctx.lineTo(centerX + Math.cos(angle) * 34, centerY + Math.sin(angle) * 34);
    ctx.stroke();
  }

  if (locked) label(ctx, "LOCK", centerX, centerY + 49, 11, "#b9ffcb", "center");
  if (mission.streak > 1) {
    label(ctx, "COMBO x" + mission.streak, centerX, height * 0.61, 15, "#ffe19f", "center");
  }

  const damage = Math.max(0, 1 - (mission.time - mission.damageAt) / 0.4);
  if (damage > 0) {
    ctx.strokeStyle = "rgba(255, 116, 96, " + damage + ")";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, width - 8, height - 8);
  }
}
