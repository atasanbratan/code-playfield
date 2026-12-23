// All measurements are in game pixels, seconds, or pixels per second.
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const CEILING = 505;
export const FLOOR = 1353;
export const PLAYER_RADIUS = 43;
export const GRAVITY = 6900;
export const RUN_SPEED = 478;
// Give a returning player extra approach distance without changing the level.
export const RESTART_RUN_UP = 160;
export const STEP_SECONDS = 1 / 120;
export const EXIT_X = 6960;

export const CAMERA_PLAYER_X = 324;
export const FLIP_COOLDOWN = 0.12;
export const FLIP_ANIMATION_SECONDS = 0.28;
export const TRAIL_LIFETIME = 0.21;
export const CRYSTAL_RADIUS = 29;

export const UP = -1;
export const DOWN = 1;
export const STATUS = Object.freeze({
  READY: "ready",
  RUNNING: "running",
  HIT: "hit",
  WON: "won",
});

export function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
