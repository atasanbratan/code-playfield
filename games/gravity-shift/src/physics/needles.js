import { PLAYER_RADIUS, CEILING, FLOOR } from "../config.js";
import { pointToSegmentSquared } from "./segment-distance.js";

// Needle art and collision both use these exact triangle vertices.
export function needleVertices(needle) {
  const base = needle.side === "top" ? CEILING : FLOOR;
  const direction = needle.side === "top" ? 1 : -1;
  return [
    { x: needle.x, y: base },
    { x: needle.x + needle.width, y: base },
    { x: needle.x + needle.width / 2, y: base + direction * needle.height },
  ];
}

function cross(a, b, p) {
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

export function hitsNeedle(player, needle) {
  if (player.x + PLAYER_RADIUS < needle.x || player.x - PLAYER_RADIUS > needle.x + needle.width) return false;

  const points = needleVertices(needle);
  const signs = points.map((point, index) => cross(point, points[(index + 1) % 3], player));
  if (signs.every(value => value >= 0) || signs.every(value => value <= 0)) return true;

  return points.some((point, index) =>
    pointToSegmentSquared(player, point, points[(index + 1) % 3]) < PLAYER_RADIUS ** 2);
}
