import { WIDTH, HEIGHT, PLAYER_RADIUS, TRAIL_LIFETIME } from "../config.js";

export function drawTrails(context, { player, cameraX }) {
  for (const trail of player.trails) {
    context.globalAlpha = trail.lifetime / TRAIL_LIFETIME * 0.19;
    context.fillStyle = trail.color;
    context.beginPath();
    context.arc(trail.x - cameraX, trail.y,
      PLAYER_RADIUS * (0.4 + trail.lifetime * 0.9), 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

export function drawParticles(context, draw, { player, cameraX }) {
  for (const particle of player.particles) {
    context.globalAlpha = Math.max(0, particle.lifetime / particle.maximumLifetime);
    draw.rect(particle.x - cameraX, particle.y, particle.size, particle.size, particle.color);
  }
  context.globalAlpha = 1;
}

export function drawVignette(context) {
  const vignette = context.createRadialGradient(
    WIDTH * 0.48, HEIGHT * 0.49, 410, WIDTH * 0.5, HEIGHT * 0.49, 1120,
  );
  vignette.addColorStop(0, "#00000000");
  vignette.addColorStop(1, "#00000088");
  context.fillStyle = vignette;
  context.fillRect(0, 0, WIDTH, HEIGHT);
}
