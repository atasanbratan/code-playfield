import { DOWN, STEP_SECONDS, TRAIL_LIFETIME } from "../config.js";

// Deterministic particles make gameplay replays visually reproducible.
export function createBurst(game, x, y, color, count = 16) {
  for (let index = 0; index < count; index++) {
    const angle = index * Math.PI * 2 / count + game.frame * 0.41;
    const speed = 130 + (index * 43 % 380);
    const lifetime = 0.4 + (index % 5) * 0.07;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      lifetime,
      maximumLifetime: lifetime,
      color,
      size: 3 + (index % 3) * 2,
    });
  }
}

export function addTrail(game) {
  if (game.frame % 2 !== 0) return;

  game.trails.push({
    x: game.x,
    y: game.y,
    color: game.gravity === DOWN ? "#ffb75f" : "#6af5ef",
    lifetime: TRAIL_LIFETIME,
  });
}

export function updateParticles(game) {
  for (const particle of game.particles) {
    particle.x += particle.vx * STEP_SECONDS;
    particle.y += particle.vy * STEP_SECONDS;
    particle.vy += 250 * STEP_SECONDS;
    particle.lifetime -= STEP_SECONDS;
  }
  game.particles = game.particles.filter((particle) => particle.lifetime > 0);

  for (const trail of game.trails) {
    trail.lifetime -= STEP_SECONDS;
  }
  game.trails = game.trails.filter((trail) => trail.lifetime > 0);
}
