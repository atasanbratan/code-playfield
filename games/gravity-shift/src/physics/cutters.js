import { PLAYER_RADIUS } from "../config.js";
import { cutterArms } from "../level/geometry.js";
import { pointToSegmentSquared } from "./segment-distance.js";

export function hitsCutter(player, cutter, time) {
  const reach = cutter.radius + cutter.bladeWidth + PLAYER_RADIUS;
  if (Math.abs(player.x - cutter.x) > reach) return false;

  const collisionRadius = PLAYER_RADIUS + cutter.bladeWidth;
  return cutterArms(cutter, time).some(end =>
    pointToSegmentSquared(player, cutter, end) < collisionRadius ** 2);
}
