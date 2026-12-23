import { project } from "../world/projection.js";
import { polygon, glow } from "./drawing.js";

function corners(asteroid, radius) {
  return Array.from({ length: 11 }, (_, index) => {
    const angle = index * Math.PI * 2 / 11 + asteroid.spin;
    const jagged = radius * (0.84 + 0.17 * Math.sin(index * 19.3 + asteroid.id * 2.81));
    return [Math.cos(angle) * jagged, Math.sin(angle) * jagged];
  });
}

function drawRock(ctx, asteroid, projected) {
  const radius = Math.max(3, asteroid.radius * projected.scale);
  ctx.save();
  ctx.translate(projected.x, projected.y);
  const damage = 1 - asteroid.durability / asteroid.maxDurability;
  glow(ctx, 0, 0, radius * (2.2 + damage), "#ff803aaa");

  const points = corners(asteroid, radius);
  polygon(ctx, points, "#574b4d", "#d3a373", Math.max(1, radius * 0.018));
  const center = [-radius * 0.14, -radius * 0.18];
  const colors = ["#9b8377", "#6a5953", "#443a44", "#8a6456", "#51464b"];

  for (let index = 0; index < points.length; index++) {
    const shade = Math.floor((Math.sin(index * 1.3 + asteroid.spin) + 1) * 2);
    polygon(ctx, [center, points[index], points[(index + 1) % points.length]], colors[shade]);
  }

  for (let index = 0; index < 3; index++) {
    const angle = asteroid.spin + index * 2.4;
    ctx.fillStyle = "#312a37";
    ctx.beginPath();
    ctx.ellipse(Math.cos(angle) * radius * 0.48, Math.sin(angle) * radius * 0.35,
      radius * 0.14, radius * 0.08, angle, 0, 2 * Math.PI);
    ctx.fill();
  }

  ctx.restore();
}

export function drawAsteroids(ctx, mission, aim, width, height) {
  const visible = mission.asteroids
    .map(asteroid => ({ asteroid, projected: project(asteroid, aim, width, height) }))
    .filter(entry => entry.projected)
    .sort((a, b) => b.projected.depth - a.projected.depth);

  for (const { asteroid, projected } of visible) {
    drawRock(ctx, asteroid, projected);
  }
}

export function drawImpacts(ctx, mission, aim, width, height) {
  for (const impact of mission.impacts) {
    const projection = project(impact, aim, width, height);
    if (!projection) continue;
    const age = (mission.time - impact.created) / 0.7;
    const radius = impact.radius * projection.scale * (1 + age * 3.8);
    ctx.save();
    ctx.globalAlpha = 1 - age;
    glow(ctx, projection.x, projection.y, radius, "#ffe4a3");
    for (let index = 0; index < 12; index++) {
      const angle = index * Math.PI * 2 / 12;
      const x = projection.x + Math.cos(angle) * radius * age;
      const y = projection.y + Math.sin(angle) * radius * age;
      ctx.fillStyle = index % 2 ? "#fff2b5" : "#7af4f1";
      ctx.fillRect(x, y, 2 + radius * 0.035, 2 + radius * 0.035);
    }
    ctx.restore();
  }
}
