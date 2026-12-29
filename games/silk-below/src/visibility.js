import { TILE, open, tile } from "./maze.js";

export function visible(grid, from, to) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(length / 2));
  for (let i = 1; i <= steps; i++) {
    const point = tile({ x: from.x + dx * i / steps, y: from.y + dy * i / steps });
    if (!open(grid, point.x, point.y)) return false;
  }
  return true;
}

// Cast enough short rays for a pixel-art occlusion mask. Include the near
// wall surface, but leave anything behind it in darkness.
export function lightBoundary(grid, origin, radius) {
  const boundary = [];
  for (let i = 0; i < 128; i++) {
    const angle = i * Math.PI / 64;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let distance = 0;
    while (distance < radius) {
      distance = Math.min(radius, distance + 1.5);
      const point = tile({ x: origin.x + dx * distance, y: origin.y + dy * distance });
      if (!open(grid, point.x, point.y)) {
        distance = Math.min(radius, distance + 2);
        break;
      }
    }
    boundary.push({ x: origin.x + dx * distance, y: origin.y + dy * distance });
  }
  return boundary;
}
