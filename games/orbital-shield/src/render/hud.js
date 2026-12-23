import { MISSION_SECONDS, RETICLE_Y, SHIELD_MAX, clamp } from "../config.js";
import { label, polygon } from "./drawing.js";
import { lockedTarget, project } from "../world/projection.js";

function drawInstruments(ctx, width, height, mission) {
  const margin = Math.max(12, width * 0.035);
  const compact = width > height;
  const boxWidth = Math.min(width * 0.41, compact ? 184 : 220);
  const boxHeight = compact ? 62 : 75;
  const top = compact ? 10 : 24;
  const right = width - margin;

  for (const x of [margin, right - boxWidth]) {
    ctx.fillStyle = "#061623bd";
    ctx.fillRect(x, top, boxWidth, boxHeight);
    ctx.strokeStyle = "#548e9f80";
    ctx.lineWidth = 1;
    ctx.strokeRect(x, top, boxWidth, boxHeight);
  }

  label(ctx, "ORBITAL SHIELD", margin + 9, top + 17, 10, "#a0c0d2");
  label(ctx, "WAVE " + mission.wave + "/3", margin + 9, top + 38, 16, "#def8ff");
  label(ctx, Math.ceil(Math.max(0, MISSION_SECONDS - mission.time)) + " s",
    right - 9, top + 17, 15, "#def8ff", "right");
  label(ctx, String(mission.score).padStart(4, "0"), right - 9, top + 46, 24, "#fbd89b", "right");

  for (let index = 0; index < SHIELD_MAX; index++) {
    ctx.fillStyle = index < mission.shield ? "#62ece0" : "#2a4757";
    ctx.fillRect(margin + 9 + index * 14, top + 47, 10, 5);
  }
}

function drawThreatMarkers(ctx, width, height, mission, aim) {
  for (const asteroid of mission.asteroids) {
    const location = project(asteroid, aim, width, height);
    if (!location) continue;
    if (location.x >= 0 && location.x <= width && location.y >= 0 && location.y <= height) continue;
    const x = clamp(location.x, 20, width - 20);
    const y = clamp(location.y, 90, height - 24);
    const angle = Math.atan2(location.y - height * RETICLE_Y, location.x - width / 2);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    polygon(ctx, [[10, 0], [-5, -6], [-1, 0], [-5, 6]], "#ffb575");
    ctx.restore();
  }
}

export function drawHud(ctx, width, height, mission, aim) {
  const target = lockedTarget(mission.asteroids, aim);
  const locked = Boolean(target);
  const x = width / 2, y = height * RETICLE_Y;
  const color = locked ? "#b9ffcb" : "#8ad5e2";
  drawInstruments(ctx, width, height, mission);
  drawThreatMarkers(ctx, width, height, mission, aim);

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.arc(x, y, locked ? 22 : 17, 0, Math.PI * 2);
  ctx.stroke();

  for (let index = 0; index < 4; index++) {
    const angle = index * Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(angle) * 25, y + Math.sin(angle) * 25);
    ctx.lineTo(x + Math.cos(angle) * 34, y + Math.sin(angle) * 34);
    ctx.stroke();
  }

  if (target) {
    label(ctx, "LOCK", x, y + 47, 11, "#b9ffcb", "center");
    const barWidth = target.maxDurability * 15;
    for (let index = 0; index < target.maxDurability; index++) {
      ctx.fillStyle = index < target.durability ? "#ffa86d" : "#394752";
      ctx.fillRect(x - barWidth / 2 + index * 15, y + 54, 12, 4);
    }
  }
  if (mission.streak > 1) {
    label(ctx, "COMBO x" + mission.streak, x, height * 0.61, 15, "#ffe19f", "center");
  }

  const damage = Math.max(0, 1 - (mission.time - mission.damageAt) / 0.4);
  if (damage > 0) {
    ctx.strokeStyle = "rgba(255, 116, 96, " + damage + ")";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, width - 8, height - 8);
  }
}
