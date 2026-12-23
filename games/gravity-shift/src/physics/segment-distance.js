import { clamp } from "../config.js";

export function pointToSegmentSquared(point, start, finish) {
  const dx = finish.x - start.x, dy = finish.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return (point.x - start.x) ** 2 + (point.y - start.y) ** 2;
  const fraction = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1);
  const nearestX = start.x + fraction * dx;
  const nearestY = start.y + fraction * dy;
  return (point.x - nearestX) ** 2 + (point.y - nearestY) ** 2;
}
