import * as R from './rules.js';
import { cast } from './cast.js';
import { absorb, burnWalls } from './powers.js';

export const idle = () => ({ steer: 0, boost: false, brake: false, leap: false, use: -1 });

export function createRider(id, x, z, heading) {
  return {
    id, x, z, heading, y: 0, lift: 0, prevX: x, prevZ: z, prevY: 0, prevHeading: heading,
    speed: R.SPEED.cruise, steer: 0, energy: R.ENERGY.start, grind: 0, grindSide: 0, boosting: false,
    spent: false, scrapeWait: 0, alive: true, kills: 0, trail: [],
    powers: [], shield: 0, ghost: 0, input: idle(), think: id * 2
  };
}

function setSpeed(rider, input, pace) {
  if (!input.boost) rider.spent = false;
  if (rider.energy <= 0) rider.spent = true;
  rider.boosting = input.boost && !rider.spent;
  const wanted = rider.boosting ? R.SPEED.boost : input.brake ? R.SPEED.brake : R.SPEED.cruise;
  const target = wanted * pace * (1 + rider.grind * .14);
  rider.speed += (target - rider.speed) * R.STEP * (input.brake ? 5 : 2.8);
  const change = rider.boosting ? -R.ENERGY.boost : R.ENERGY.regen;
  rider.energy = R.clamp(rider.energy + (change + rider.grind * R.ENERGY.grind) * R.STEP, 0, R.ENERGY.max);
}

function turnBike(rider, input) {
  rider.steer += (R.clamp(input.steer, -1, 1) - rider.steer) * R.STEP * 11;
  const air = rider.y > .2 ? .45 : 1;
  rider.heading += rider.steer * R.GRIP / rider.speed * air * R.STEP;
}

function jump(arena, rider, input) {
  if (input.leap && rider.y === 0 && rider.energy >= R.LEAP.cost) {
    rider.energy -= R.LEAP.cost;
    rider.lift = R.LEAP.lift;
    arena.emit('leap', rider);
  }
  if (rider.lift === 0 && rider.y === 0) return;
  rider.lift -= R.LEAP.gravity * R.STEP;
  rider.y += rider.lift * R.STEP;
  if (rider.y > 0) return;
  rider.y = rider.lift = 0;
  arena.emit('land', rider);
}

function alignTo(rider, hit, side) {
  const parallel = Math.atan2(hit.tx * side, -hit.tz * side);
  const change = R.angleBetween(rider.heading, parallel);
  rider.heading += change + (Math.sign(change) || 1) * .07;
}

// A shield breaks open a light wall, or turns the bike along a solid one.
function breakThrough(arena, rider, hit, dx, dz) {
  if (!absorb(arena, rider)) return false;
  if (hit.owner < 0) alignTo(rider, hit, Math.sign(dx * hit.tx + dz * hit.tz) || 1);
  else burnWalls(arena, rider.x + dx * hit.distance, rider.z + dz * hit.distance, 4);
  return true;
}

// A shallow touch slides along the wall for energy; anything steeper is a crash.
function glance(arena, rider, hit, dx, dz) {
  const along = dx * hit.tx + dz * hit.tz;
  if (Math.abs(along) < .9) return false;
  if (rider.scrapeWait <= 0) {
    if (rider.energy < R.ENERGY.scrape) return false;
    rider.energy -= R.ENERGY.scrape;
    rider.scrapeWait = .35;
    arena.emit('scrape', rider);
  }
  alignTo(rider, hit, Math.sign(along));
  return true;
}

function advance(arena, rider) {
  const distance = rider.speed * R.STEP;
  let hit;
  for (let attempt = 0; attempt < 3; attempt++) {
    const [dx, dz] = R.forward(rider.heading), over = rider.y > R.LEAP.clear || rider.ghost > 0;
    hit = cast(arena, rider, rider.x, rider.z, dx, dz, distance + R.NOSE, over);
    if (hit.owner === null) {
      rider.x += dx * distance;
      rider.z += dz * distance;
      return;
    }
    if (!glance(arena, rider, hit, dx, dz) && !breakThrough(arena, rider, hit, dx, dz)) break;
  }
  arena.crash(rider, hit.owner);
}

function layRibbon(rider, limit) {
  const [dx, dz] = R.forward(rider.heading);
  const x = rider.x - dx * R.TAIL, z = rider.z - dz * R.TAIL, last = rider.trail.at(-1);
  if (last && Math.hypot(x - last.x, z - last.z) < R.POINT_GAP) return;
  rider.trail.push({ x, z, gap: !last || rider.y > .2 });
  while (rider.trail.length * R.POINT_GAP > limit) rider.trail.shift();
}

// Riding beside any light wall charges energy: closer is faster.
function feelWalls(arena, rider) {
  let nearest = R.GRIND_RANGE, side = 0;
  for (const sign of rider.y > .2 ? [] : [-1, 1]) {
    const [dx, dz] = R.forward(rider.heading + sign * Math.PI / 2);
    const hit = cast(arena, rider, rider.x, rider.z, dx, dz, nearest);
    if (hit.owner === null || hit.owner < 0) continue;
    nearest = hit.distance;
    side = sign;
  }
  const close = side ? .35 + .65 * (1 - nearest / R.GRIND_RANGE) : 0;
  rider.grind += (close - rider.grind) * R.STEP * 9;
  rider.grindSide = side;
}

export function moveRider(arena, rider, input, pace, limit) {
  Object.assign(rider, { prevX: rider.x, prevZ: rider.z, prevY: rider.y, prevHeading: rider.heading });
  for (const timer of ['scrapeWait', 'shield', 'ghost']) rider[timer] = Math.max(0, rider[timer] - R.STEP);
  feelWalls(arena, rider);
  setSpeed(rider, input, pace);
  turnBike(rider, input);
  jump(arena, rider, input);
  advance(arena, rider);
  if (rider.alive) layRibbon(rider, limit);
}
