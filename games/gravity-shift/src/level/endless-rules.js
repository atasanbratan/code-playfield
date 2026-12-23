import { CEILING, FLOOR, PLAYER_RADIUS, GRAVITY, RUN_SPEED, STEP_SECONDS, FLIP_COOLDOWN } from "../config.js";

export const SPEED_LIMIT = 820;
export const SPEED_ACCELERATION = 9;
export const LOOKAHEAD = 3400;
export const KEEP_BEHIND = 1500;
export const REACTION_MARGIN = 0.16;
export const MAX_STEP_DISTANCE = SPEED_LIMIT * STEP_SECONDS;

// Calculate the actual semi-implicit Euler travel time used by the game,
// rather than relying on a continuous approximation.
export function railTravelSeconds() {
  const distance = FLOOR - CEILING - 2 * PLAYER_RADIUS;
  let travelled = 0;
  let velocity = 0;
  let steps = 0;
  while (travelled < distance) {
    velocity += GRAVITY * STEP_SECONDS;
    travelled += velocity * STEP_SECONDS;
    steps++;
  }
  return steps * STEP_SECONDS;
}

export const RAIL_TRAVEL_SECONDS = railTravelSeconds();
export const MIN_GAP = Math.ceil(
  2 * PLAYER_RADIUS + 2 * MAX_STEP_DISTANCE
  + SPEED_LIMIT * (RAIL_TRAVEL_SECONDS + FLIP_COOLDOWN + REACTION_MARGIN),
);

export function speedAtTime(seconds) {
  return Math.min(SPEED_LIMIT, RUN_SPEED + seconds * SPEED_ACCELERATION);
}

// A safe rail is guaranteed by the maximum possible obstacle extent,
// including any movement. The transition gap includes both collision radii,
// two worst-case integration steps, travel time, cooldown and reaction margin.
export function certifyObstacle(previous, obstacle) {
  const maximumHeight = obstacle.height + (obstacle.motion?.amplitude ?? 0);
  const clearOppositeRail = maximumHeight < FLOOR - CEILING - 2 * PLAYER_RADIUS - 60;
  const gap = previous ? obstacle.x - (previous.x + previous.width) : obstacle.x;
  const sufficientGap = gap >= MIN_GAP;
  const anchored = obstacle.side === "top" || obstacle.side === "bottom";
  const expectedFirst = previous || obstacle.side === "bottom";
  const safeGravity = obstacle.side === "bottom" ? -1 : 1;
  const flipX = previous
    ? previous.x + previous.width + PLAYER_RADIUS + MAX_STEP_DISTANCE : 0;

  return {
    id: obstacle.id,
    passable: Boolean(clearOppositeRail && sufficientGap && anchored && expectedFirst),
    safeGravity,
    flipX,
    gap,
    maximumHeight,
  };
}
