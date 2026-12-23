import { CEILING, FLOOR, PLAYER_RADIUS, GRAVITY, RUN_SPEED, STEP_SECONDS, FLIP_COOLDOWN } from "../config.js";
import { segmentBounds } from "./segment-bounds.js";

export const SPEED_LIMIT = 720;
export const SPEED_ACCELERATION = 2;
export const LOOKAHEAD = 3400;
export const KEEP_BEHIND = 1500;
export const REACTION_MARGIN = 0.16;
export const MAX_STEP_DISTANCE = SPEED_LIMIT * STEP_SECONDS;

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

// Certify the full segment envelope: a worst-case bound for every rotor pose,
// pulsing gate, spike and platform, and enough transition distance at max speed.
export function certifySegment(previous, segment) {
  const bounds = segmentBounds(segment);
  const maximumHeight = Math.max(...bounds.map(bound => bound.extent));
  const clearOppositeRail = maximumHeight < FLOOR - CEILING - 2 * PLAYER_RADIUS - 60;
  const allInsideEnvelope = bounds.length > 0 && bounds.every(bound =>
    bound.correctSide && Number.isFinite(bound.left) && Number.isFinite(bound.right)
    && Number.isFinite(bound.extent) && bound.extent > 0 && bound.right > bound.left
    && bound.left >= segment.start - 0.001 && bound.right <= segment.end + 0.001);
  const gap = previous ? segment.start - previous.end : segment.start;
  const anchored = segment.side === "top" || segment.side === "bottom";
  const expectedFirst = previous || segment.side === "bottom";
  const flipX = previous ? previous.end + PLAYER_RADIUS + MAX_STEP_DISTANCE : 0;

  return {
    id: segment.id,
    kind: segment.kind,
    passable: Boolean(clearOppositeRail && allInsideEnvelope && gap >= MIN_GAP && anchored && expectedFirst),
    safeGravity: segment.side === "bottom" ? -1 : 1,
    flipX,
    gap,
    maximumHeight,
  };
}
