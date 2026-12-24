import { CEILING, DOWN, FLOOR, PLAYER_RADIUS, STATUS, STEP_SECONDS, FLIP_COOLDOWN } from "../config.js";
import { movePlayer } from "../physics/movement.js";
import { checkObstacles } from "../physics/level-events.js";
import { flipGravity } from "../physics/flip.js";
import { speedAtTime, WINDOW_STEPS } from "./endless-rules.js";

export function proofStart(time = 0) {
  return {
    x: 0, time, frame: 0, y: FLOOR - PLAYER_RADIUS, gravity: DOWN,
    velocityY: 0, lastFlip: -100, platformContact: null, status: STATUS.RUNNING,
    emit() {}, burst() {},
  };
}

function throughTransition(previous, section) {
  if (!previous) return section;
  const level = {};
  for (const list of ["obstacles", "platforms", "cutters", "needles"]) {
    level[list] = [...previous[list], ...section[list]];
  }
  return level;
}

export function advanceProof(player, frame) {
  while (player.frame < frame) {
    player.time += STEP_SECONDS;
    player.frame++;
    player.speed = speedAtTime(player.time);
    movePlayer(player);
    checkObstacles(player);
    if (player.status !== STATUS.RUNNING) return false;
  }
  return true;
}

function atLanding(player, gate) {
  return player.x === gate.x && player.gravity === gate.gravity
    && player.platformContact === gate.platformContact
    && player.y === gate.y && player.velocityY === 0 && player.time - player.lastFlip >= FLIP_COOLDOWN;
}

// Check every integer delay. Identical landing states let us compose the
// windows without assuming a player makes the same timing error every time.
function checkGate(start, gate, level) {
  if (gate.first < start.frame || gate.last - gate.first < WINDOW_STEPS) return null;
  const waiting = { ...start, level };
  if (!advanceProof(waiting, gate.first)) return null;
  let landing;
  for (let frame = gate.first; frame <= gate.last; frame++) {
    if (!advanceProof(waiting, frame)) return null;
    landing = { ...waiting };
    if (!flipGravity(landing) || !advanceProof(landing, gate.frame) || !atLanding(landing, gate)) return null;
  }
  return landing;
}

export function certifySection(start, previous, section) {
  if (section.start <= start.x + PLAYER_RADIUS || !section.gates.length) return null;
  const level = throughTransition(previous, section);
  let player = start;
  for (const gate of section.gates) {
    player = checkGate(player, gate, level);
    if (!player) return null;
  }
  // The drop pattern ends with an untapped descent from the moving lift.
  if (!advanceProof(player, section.exit.frame)) return null;
  const rail = player.gravity === DOWN ? FLOOR - PLAYER_RADIUS : CEILING + PLAYER_RADIUS;
  if (player.y !== rail || player.velocityY !== 0 || player.platformContact !== null) return null;
  if (previous && player.x <= previous.end + PLAYER_RADIUS) return null;

  // Also prove the entire trailing edge safe on its own. The next section
  // replays that overlap with its first flip from the saved checkpoint.
  const exit = { ...player, level: null };
  while (player.x <= section.end + PLAYER_RADIUS) {
    if (!advanceProof(player, player.frame + 1)) return null;
  }
  return exit;
}
