import { radius } from "./physics.js";

// Outline in island widths relative to the grass at the center of the sprite.
// At 120 Hz even the fastest approach moves less than one radius per step.
const rim = [
  [-0.5, 0], [0.5, 0], [0.49, 0.082], [0.38, 0.225], [0.19, 0.38],
  [0.04, 0.49], [-0.06, 0.49], [-0.21, 0.39], [-0.39, 0.235], [-0.49, 0.075]
];

export function rockContact(ball, target) {
  const { x, y, width } = target;
  let closest = radius;
  let normal;
  for (const [i, [ax, ay]] of rim.entries()) {
    const [bx, by] = rim[(i + 1) % rim.length];
    const dx = (bx - ax) * width;
    const dy = (by - ay) * width;
    const px = ball.x - x - ax * width;
    const py = ball.y - y - ay * width;
    const fraction = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
    const nx = px - fraction * dx;
    const ny = py - fraction * dy;
    const distance = Math.hypot(nx, ny);
    if (distance < closest && distance > 0) {
      closest = distance;
      normal = { x: nx / distance, y: ny / distance };
    }
  }
  if (!normal) return false;
  ball.x += normal.x * (radius - closest);
  ball.y += normal.y * (radius - closest);
  ball.vx = normal.x * 310;
  ball.vy = normal.y * 310;
  return true;
}
