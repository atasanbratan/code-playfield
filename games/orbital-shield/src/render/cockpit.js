import { gradient, glow, polygon } from "./drawing.js";
import { RETICLE_Y } from "../config.js";

export function drawCockpit(ctx, width, height, mission) {
  const centerX = width / 2;
  const reticleY = height * RETICLE_Y;
  const pulse = Math.max(0, 1 - (mission.time - mission.pulseAt) / 0.24);
  const bottom = height + pulse * 15;
  const muzzleY = height * 0.67 + pulse * 8;

  // A fictional energy projector anchors the first-person view.
  const scale = width / 390;
  const point = (x, y) => [centerX + x * scale, y];
  polygon(ctx, [
    point(-112, bottom), point(-62, height * 0.84), point(-36, muzzleY + 19),
    point(36, muzzleY + 19), point(62, height * 0.84), point(112, bottom),
  ], gradient(ctx, centerX - 90, 0, centerX + 90, 0, [
    [0, "#09202b"], [0.38, "#58737c"], [0.52, "#8ca5b0"], [1, "#142633"],
  ]), "#75929c", 2);

  polygon(ctx, [
    point(-33, muzzleY + 9), point(-25, muzzleY - 13), point(25, muzzleY - 13),
    point(33, muzzleY + 9), point(21, muzzleY + 23), point(-21, muzzleY + 23),
  ], "#071522", "#66d5dc", 2);
  glow(ctx, centerX, muzzleY + 4, 36 * scale * (1 + pulse), "#4eefedaa");

  polygon(ctx, [
    point(-47, height * 0.86), point(-25, height * 0.78),
    point(25, height * 0.78), point(47, height * 0.86),
    point(31, height * 0.95), point(-31, height * 0.95),
  ], "#102c3c", "#558c9a", 1.5);
  for (let index = -2; index <= 2; index++) {
    ctx.fillStyle = "#66ebd8";
    ctx.fillRect(centerX + index * 10 * scale - 2, height * 0.833, 4 * scale, 14);
  }

  if (pulse > 0) {
    ctx.save();
    ctx.globalAlpha = pulse * 0.8;
    const beam = gradient(ctx, centerX, muzzleY, centerX, reticleY, [
      [0, "#ddffec"], [0.24, "#64fbde"], [1, "#5af2eb00"],
    ]);
    polygon(ctx, [[centerX - 7, muzzleY], [centerX, reticleY], [centerX + 7, muzzleY]], beam);
    glow(ctx, centerX, muzzleY, 60 * scale, "#e7ffef");
    ctx.restore();
  }

  // Dark cockpit framing keeps attention on the center of the screen.
  polygon(ctx, [[0, height * 0.55], [width * 0.08, height * 0.82],
    [width * 0.27, height], [0, height]], "#06111d", "#477480", 2);
  polygon(ctx, [[width, height * 0.55], [width * 0.92, height * 0.82],
    [width * 0.73, height], [width, height]], "#06111d", "#477480", 2);
}
