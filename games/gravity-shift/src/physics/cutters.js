import { PLAYER_RADIUS, clamp } from "../config.js";
import { cutterArms } from "../level/geometry.js";

export function pointToSegmentSquared(point, start, finish) {
  const dx = finish.x - start.x, dy = finish.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return (point.x - start.x) ** 2 + (point.y - start.y) ** 2;
  const fraction = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1);
  const nearestX = start.x + fraction * dx;
  const nearestY = start.y + fraction * dy;
  return (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2;
}

export function hitsCutter(player, cutter, time) {
  const reach = cutter.radius + cutter.bladeWidth + PLAYER_RADIUS;
  if (Math.abs(player.x - cutter.x) > reach) return false;

  const collisionRadius = PLAYER_RADIUS + cutter.bladeWidth;
  return cutterArms(cutter, time).some(end =>
    pointToSegmentSquared(player, cutter, end) < collisionRadius ** 2);
}
