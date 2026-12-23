import { CEILING, FLOOR } from "../config.js";

function block(segment, between, moving = false, x = segment.start, width = between(150, 270)) {
  const item = {
    id: segment.id, segmentId: segment.id, side: segment.side, x, width,
    height: between(145, 280) + (segment.stage - 1) * 25,
  };
  if (moving) item.motion = {
    amplitude: between(55, 125), speed: between(15, 31) / 10, phase: between(0, 628) / 100,
  };
  segment.obstacles.push(item);
  return x + width;
}

function needles(segment, between, start = segment.start, count = between(3, 5)) {
  let x = start;
  for (let index = 0; index < count; index++) {
    const width = between(52, 82);
    segment.needles.push({
      id: segment.id * 10 + index, segmentId: segment.id, side: segment.side,
      x, width, height: between(175, 315) + (segment.stage - 1) * 30,
    });
    x += width + 9;
  }
  return x - 9;
}

function rotor(segment, between) {
  const radius = between(125, 170) + (segment.stage - 1) * 4;
  const bladeWidth = 19;
  const reach = radius + bladeWidth;
  const inset = reach + 12;
  segment.cutters.push({
    id: segment.id, segmentId: segment.id,
    x: segment.start + reach,
    y: segment.side === "top" ? CEILING + inset : FLOOR - inset,
    radius, bladeWidth, arms: 3,
    speed: between(17, 29) / 10 * (between(0, 1) ? 1 : -1),
    phase: between(0, 628) / 100,
  });
  // A rail-mounted base makes the cutter a real obstacle even between blade sweeps.
  segment.obstacles.push({
    id: segment.id, segmentId: segment.id, side: segment.side,
    x: segment.start + reach - 42, width: 84, height: 100,
  });
  return segment.start + reach * 2;
}

function bridge(segment, between) {
  const width = between(350, 430);
  const height = 36;
  segment.platforms.push({
    id: segment.id, segmentId: segment.id,
    x: segment.start, width, height,
    y: segment.side === "top" ? CEILING + 180 : FLOOR - 216,
  });
  // A shorter rail hazard underneath the shelf creates an alternate platform route.
  segment.obstacles.push({
    id: segment.id, segmentId: segment.id, side: segment.side,
    x: segment.start + 90, width: 155, height: 105,
  });
  return segment.start + width;
}

export function buildSection(id, kind, start, side, between, stage = 1) {
  const segment = { id, kind, start, side, stage, obstacles: [], needles: [], cutters: [], platforms: [] };
  switch (kind) {
    case "block": segment.end = block(segment, between); break;
    case "piston": segment.end = block(segment, between, true); break;
    case "needles": segment.end = needles(segment, between); break;
    case "rotor": segment.end = rotor(segment, between); break;
    case "platform": segment.end = bridge(segment, between); break;
    case "combo": {
      const end = block(segment, between, true, start, 150);
      segment.end = needles(segment, between, end + 35, 3);
      break;
    }
    default: throw Error("Unknown Infinity section: " + kind);
  }
  return segment;
}
