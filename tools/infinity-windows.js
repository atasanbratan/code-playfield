import assert from "node:assert/strict";
import { CEILING, DOWN, FLOOR, GRAVITY, PLAYER_RADIUS, STEP_SECONDS, UP } from "../games/gravity-shift/src/config.js";
import { platformY, obstacleAtTime } from "../games/gravity-shift/src/level/geometry.js";
import { flipGravity } from "../games/gravity-shift/src/physics/flip.js";
import { advanceProof } from "../games/gravity-shift/src/level/endless-proof.js";

// Conservative bounds on *any* surviving player's center at this x.
// Ignore blade tips and use only the solid mount. At the exact needle
// center the entire vertical line through its tip is inside the triangle.
function corridor(player) {
  let top = CEILING + PLAYER_RADIUS;
  let bottom = FLOOR - PLAYER_RADIUS;
  function block(side, height) {
    if (side === "top") top = Math.max(top, CEILING + height + PLAYER_RADIUS);
    else bottom = Math.min(bottom, FLOOR - height - PLAYER_RADIUS);
  }
  for (const shape of player.level.obstacles) {
    if (player.x < shape.x || player.x > shape.x + shape.width) continue;
    block(shape.side, obstacleAtTime(shape, player.time).height);
  }
  for (const shape of player.level.needles) {
    if (player.x === shape.x + shape.width / 2) block(shape.side, shape.height);
  }
  return { top, bottom };
}

// Assume gravity stays down for a whole gap. Start as high as possible
// with zero velocity. Every possible lift contact relaxes BOTH bounds,
// even if that combination of height and velocity cannot actually occur.
// Mirror this argument for constant up. Ignore all intermediate hazards.
export function requiredDirection(player, next) {
  let { top, bottom } = corridor(player);
  let falling = 0;
  let rising = 0;
  while (player.frame < next.frame) {
    if (player.frame === next.tap) assert.ok(flipGravity(player));
    assert.ok(advanceProof(player, player.frame + 1));
    falling += GRAVITY * STEP_SECONDS;
    rising += GRAVITY * STEP_SECONDS;
    let low = Math.min(FLOOR - PLAYER_RADIUS, top + falling * STEP_SECONDS);
    let high = Math.max(CEILING + PLAYER_RADIUS, bottom - rising * STEP_SECONDS);
    if (low === FLOOR - PLAYER_RADIUS) falling = 0;
    if (high === CEILING + PLAYER_RADIUS) rising = 0;
    for (const lift of player.level.platforms) {
      if (player.x < lift.x - PLAYER_RADIUS || player.x > lift.x + lift.width + PLAYER_RADIUS) continue;
      const old = platformY(lift, player.time - STEP_SECONDS);
      const y = platformY(lift, player.time);
      if (top <= old - PLAYER_RADIUS + 0.001) {
        low = Math.min(low, y - PLAYER_RADIUS);
        falling = 0;
      }
      if (bottom >= old + lift.height + PLAYER_RADIUS - 0.001) {
        high = Math.max(high, y + lift.height + PLAYER_RADIUS);
        rising = 0;
      }
    }
    top = low;
    bottom = high;
  }
  const after = corridor(player);
  if (top > after.bottom + 0.001) return UP;
  if (bottom < after.top - 0.001) return DOWN;
  return null;
}

// Move just one tap until the first failure on either side. Require
// survival through the next decision and rejoining its landing state.
export function measureWindow(start, gate, next) {
  function survives(frame) {
    const player = { ...start };
    return frame >= start.frame && frame < next.tap
      && advanceProof(player, frame) && flipGravity(player)
      && advanceProof(player, next.tap) && flipGravity(player)
      && advanceProof(player, next.frame) && player.y === next.y && player.velocityY === 0
      && player.platformContact === next.platformContact;
  }

  let first = gate.tap;
  let last = gate.tap;
  assert.ok(survives(first));
  while (survives(first - 1)) first--;
  while (survives(last + 1)) last++;
  assert.ok(first <= gate.first && last >= gate.last);
  return (last - first) * STEP_SECONDS;
}
