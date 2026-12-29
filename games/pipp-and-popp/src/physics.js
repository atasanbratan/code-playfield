export const step = 1 / 120;
export const anchor = { x: 339, y: 246 };
export const radius = 69;
const gravity = 1280;

// Pipp pumps the swing towards the gap. The cord stretches at peak speed.
export function swing(time) {
  const phase = time * 1.88;
  const angle = 0.79 - 0.65 * Math.cos(phase);
  const speed = 0.65 * 1.88 * Math.sin(phase);
  const length = 426 + 35 * speed ** 2;
  const thrust = 860 + speed * 185;
  return {
    x: anchor.x + length * Math.sin(angle),
    y: anchor.y + length * Math.cos(angle),
    vx: thrust * Math.cos(angle),
    vy: -thrust * Math.sin(angle)
  };
}

export function fly(ball, level, dt) {
  const wind = level.wind || 0;
  ball.x += ball.vx * dt + wind * dt ** 2 / 2;
  ball.y += ball.vy * dt + gravity * dt ** 2 / 2;
  ball.vx += wind * dt;
  ball.vy += gravity * dt;
  if (ball.y < radius) {
    ball.y = radius;
    ball.vy = Math.abs(ball.vy) * 0.35;
  }
}

export function lands(ball, before, target, previous) {
  const gap = previous.y - before.y - radius;
  const depth = ball.y + radius - target.y;
  if (gap < 0 || depth < 0 || gap + depth === 0) return false;
  const fraction = gap / (gap + depth);
  const dx = before.x - previous.x;
  const end = ball.x - target.x;
  return Math.abs(dx + fraction * (end - dx)) <= target.width / 2;
}
