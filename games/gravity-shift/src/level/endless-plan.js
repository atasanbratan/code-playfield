import { CEILING, FLOOR, PLAYER_RADIUS, DOWN } from "../config.js";
import { advanceClock, travelSteps, WINDOW_STEPS } from "./endless-rules.js";
import { liftGate, railGate } from "./endless-shapes.js";
import { platformY } from "./geometry.js";

const crossing = FLOOR - CEILING - PLAYER_RADIUS * 2;

function rightEdge(section) {
  const shapes = [...section.obstacles, ...section.needles, ...section.platforms];
  return Math.max(...shapes.map(shape => shape.x + shape.width),
    ...section.cutters.map(blade => blade.x + blade.radius + blade.bladeWidth));
}

export function planSection(id, pattern, difficulty, start, random, previousEnd = 0) {
  const section = {
    id, kind: pattern, stage: difficulty.stage, gates: [],
    obstacles: [], needles: [], platforms: [], cutters: [],
  };
  let cursor = start;

  function addGate(kind, wait, travel, settle, rise) {
    const first = cursor.frame + wait;
    const last = first + WINDOW_STEPS;
    const clock = advanceClock(cursor, last - cursor.frame + travelSteps(travel) + settle);
    const gravity = -cursor.gravity;
    const gate = {
      ...clock, kind, gravity, rise, first, last,
      platformContact: rise ? id * 10 + section.platforms.length : null,
      y: gravity === DOWN ? FLOOR - PLAYER_RADIUS : CEILING + PLAYER_RADIUS,
    };
    if (rise) {
      const clearEdge = section.gates.length ? rightEdge(section) : previousEnd;
      liftGate(section, gate, random, clearEdge);
      const lift = section.platforms.at(-1);
      const offset = gravity === DOWN ? -PLAYER_RADIUS : lift.height + PLAYER_RADIUS;
      gate.y = platformY(lift, clock.time) + offset;
    } else {
      railGate(section, gate, random, difficulty.height);
    }
    section.gates.push(gate);
    cursor = gate;
  }

  for (const kind of pattern.split(" ")) {
    const wait = id === 0 ? 0 : random(...difficulty.wait);
    if (["bounce", "kick", "drop"].includes(kind)) {
      const short = kind === "kick";
      const rise = short ? random(230, 268) : random(337, 395);
      addGate(kind, wait, rise + 36, short ? 5 : random(7, 13), rise);
      if (kind !== "drop") {
        const pause = difficulty.stage === 5 ? random(0, 6) : random(9, 21);
        addGate(random(0, 1) ? "piston" : "needles", pause, rise + 36, short ? 8 : 12);
      } else {
        // No tap at the lip. Let gravity carry the player to the far rail.
        cursor = { ...advanceClock(cursor, 84), gravity: cursor.gravity };
        railGate(section, { ...cursor, kind: "block" }, random, difficulty.height);
      }
    } else {
      const settle = difficulty.settle ?? (kind === "rotor" ? random(19, 34) : random(10, 20));
      addGate(kind, wait, crossing, settle);
    }
  }

  const shapes = [...section.obstacles, ...section.needles, ...section.platforms];
  section.start = Math.min(...shapes.map(shape => shape.x),
    ...section.cutters.map(blade => blade.x - blade.radius - blade.bladeWidth));
  section.end = rightEdge(section);
  section.exit = cursor;
  return section;
}
