import { RUN_SPEED, STEP_SECONDS, GRAVITY } from "../config.js";

export const SPEED_LIMIT = 720;
export const SPEED_ACCELERATION = 2;
export const LOOKAHEAD = 3400;
export const KEEP_BEHIND = 1500;
export const REACTION_MARGIN = 0.16;
export const WINDOW_STEPS = Math.ceil(REACTION_MARGIN / STEP_SECONDS);

export function speedAtTime(seconds) {
  return Math.min(SPEED_LIMIT, RUN_SPEED + Math.max(0, seconds) * SPEED_ACCELERATION);
}

// Count semi-implicit Euler steps from rest, including the landing step.
export function travelSteps(distance) {
  let velocity = 0;
  let steps = 0;
  while (distance > 0) {
    velocity += GRAVITY * STEP_SECONDS;
    distance -= velocity * STEP_SECONDS;
    steps++;
  }
  return steps;
}

// Predict horizontal positions using exactly the game's order of operations.
export function advanceClock(start, frames) {
  let { x, time, frame } = start;
  for (let i = 0; i < frames; i++) {
    time += STEP_SECONDS;
    frame++;
    x += speedAtTime(time) * STEP_SECONDS;
  }
  return { x, time, frame };
}
