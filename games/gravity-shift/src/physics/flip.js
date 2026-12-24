import { FLIP_COOLDOWN } from "../config.js";

// Both touch input and the course verifier use this exact cooldown and reset.
export function flipGravity(player) {
  if (player.time - player.lastFlip < FLIP_COOLDOWN) return false;
  player.gravity *= -1;
  player.velocityY = 0;
  player.lastFlip = player.time;
  return true;
}
