import { crystalY } from "../level/geometry.js";
import { CEILING, FLOOR, PLAYER_RADIUS, CRYSTAL_RADIUS, clamp } from "../config.js";

export function obstacleBounds(obstacle) {
  const top = obstacle.side === "top" ? CEILING : FLOOR - obstacle.height;
  return {
    left: obstacle.x,
    right: obstacle.x + obstacle.width,
    top,
    bottom: top + obstacle.height,
  };
}

// Clamp the player's center to the rectangle to find its nearest point.
// If that point lies inside the circle, the player hits the obstacle.
export function hitsObstacle(player, obstacle) {
  const bounds = obstacleBounds(obstacle);
  const nearestX = clamp(player.x, bounds.left, bounds.right);
  const nearestY = clamp(player.y, bounds.top, bounds.bottom);
  const distanceSquared = (player.x - nearestX) ** 2 + (player.y - nearestY) ** 2;
  return distanceSquared < PLAYER_RADIUS ** 2;
}

export function touchesCrystal(player, crystal) {
  const distanceSquared = (player.x - crystal.x) ** 2 + (player.y - crystalY(crystal, player.time)) ** 2;
  return distanceSquared < (PLAYER_RADIUS + CRYSTAL_RADIUS) ** 2;
}
