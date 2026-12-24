import { CEILING, DOWN, FLOOR, PLAYER_RADIUS } from "../config.js";

const rail = gravity => gravity === DOWN ? "bottom" : "top";

function addBlock(section, side, x, width, height, motion) {
  const id = section.id * 10 + section.obstacles.length;
  section.obstacles.push({ id, segmentId: section.id, x, side, width, height, motion });
}

function oscillator(random, amplitude) {
  return { amplitude, speed: random(24, 49) / 10, phase: random(0, 628) / 100 };
}

function addNeedles(section, side, center, height, random) {
  const width = random(48, 62);
  for (const index of [-1, 0, 1]) {
    const id = section.id * 20 + section.needles.length;
    const x = center + index * (width + 4) - width / 2;
    const length = index === 0 ? height : Math.max(58, height - random(70, 160));
    section.needles.push({ id, segmentId: section.id, side, x, width, height: length });
  }
}

export function railGate(section, gate, random, heightRange) {
  const { x, gravity, kind } = gate;
  const side = rail(-gravity);
  const height = random(...heightRange);
  if (kind === "needles") {
    addNeedles(section, side, x, height, random);
    return;
  }
  const front = random(40, 72);
  const width = front + random(43, 76);
  if (kind === "rotor") {
    const radius = random(118, 152);
    const inset = height - 122;
    section.cutters.push({
      id: section.id * 10 + section.cutters.length, segmentId: section.id, x,
      y: side === "top" ? CEILING + inset : FLOOR - inset,
      radius, bladeWidth: 18, arms: 3, phase: random(0, 628) / 100,
      speed: random(26, 48) / 10 * (random(0, 1) ? 1 : -1),
    });
    addBlock(section, side, x - 46, 92, inset);
  } else if (kind === "piston") {
    const motion = oscillator(random, random(78, 123));
    addBlock(section, side, x - front, width, height - 50, motion);
  } else {
    addBlock(section, side, x - front, width, height);
  }
}

// Hazards on both rails force a transfer. The lift catches the
// inbound runner. The next wall determines whether to launch or ride off.
export function liftGate(section, gate, random, clearEdge) {
  const { x, gravity, rise, platformContact } = gate;
  const height = 36;
  const origin = gravity === DOWN ? CEILING : FLOOR;
  const y = origin + gravity * (rise + 2 * PLAYER_RADIUS) - (gravity === DOWN ? 0 : height);
  // Keep the approach clear of the previous cutter's entire sweep.
  const approach = gate.kind === "kick" ? 255 : random(244, 276);
  const length = Math.min(approach, x - clearEdge - 16);
  section.platforms.push({
    id: platformContact, segmentId: section.id, x: x - length, width: length + 87,
    height, y, direction: gate.kind === "drop" ? gravity : -gravity,
    motion: oscillator(random, random(24, 36)),
  });
  const near = rail(-gravity);
  if (random(0, 1)) addNeedles(section, near, x, rise - 85, random);
  else addBlock(section, near, x - 48, 95, rise - 123, oscillator(random, 52));
  const clearance = FLOOR - CEILING - 2 * PLAYER_RADIUS - height - 160;
  addBlock(section, rail(gravity), x - 52, 118, clearance - rise);
}
