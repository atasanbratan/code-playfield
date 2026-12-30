import { LEAP, angleBetween, clamp, forward } from './rules.js';
import { cast, segmentHit } from './cast.js';
import { bearing } from './powers.js';
import { chooseSlot, nearbyCell } from './tactics.js';

const ANGLES = [0, -.3, .3, -.7, .7, -1.2, 1.2, -1.9, 1.9];

// Aim ahead of the prey, each hunter on its own side, so ribbons cut across the path.
function ambush(rider, prey) {
  const [dx, dz] = forward(prey.heading);
  const lead = clamp(Math.hypot(prey.x - rider.x, prey.z - rider.z) * .6, 12, 60);
  const offset = (rider.id % 2 ? 1 : -1) * (6 + rider.id * 3);
  return Math.atan2(prey.x + dx * lead - dz * offset - rider.x, -(prey.z + dz * lead + dx * offset - rider.z));
}

// A rider about to cross this ray first will leave a wall there: treat it as one already.
function crossing(arena, rider, dx, dz, distance) {
  let nearest = distance;
  for (const other of arena.riders) {
    if (other === rider || !other.alive) continue;
    const [ox, oz] = forward(other.heading), path = other.speed * 1.3;
    // Exactly head-on the two paths are parallel and never cross, so look for the bike itself.
    const bike = segmentHit(rider.x, rider.z, dx, dz, other.x - oz * 3, other.z + ox * 3,
      other.x + oz * 3, other.z - ox * 3);
    if (dx * ox + dz * oz < 0) nearest = Math.min(nearest, bike / 2);
    const mine = segmentHit(rider.x, rider.z, dx, dz, other.x, other.z, other.x + ox * path, other.z + oz * path);
    if (mine >= nearest) continue;
    const theirs = Math.hypot(rider.x + dx * mine - other.x, rider.z + dz * mine - other.z);
    if (theirs / other.speed < mine / rider.speed + .12) nearest = mine;
  }
  return nearest;
}

// How much room remains after riding most of the way to the first obstacle.
function roomBeyond(arena, rider, heading, distance, sight) {
  const [dx, dz] = forward(heading), x = rider.x + dx * distance * .7, z = rider.z + dz * distance * .7;
  let room = 0;
  for (const bend of [-1, 0, 1]) {
    const [bx, bz] = forward(heading + bend);
    room = Math.max(room, cast(arena, rider, x, z, bx, bz, sight).distance);
  }
  return room / sight;
}

export function thinkRival(arena, rider, mode, random) {
  rider.input.leap = false;
  rider.input.use = -1;
  if (--rider.think > 0) return rider.input;
  rider.think = mode.think;
  const prey = rider.id ? arena.riders[0] : arena.riders.find(r => r.alive && r.id) || rider;
  const cell = nearbyCell(arena, rider);
  const wanted = angleBetween(rider.heading, cell ? bearing(rider, cell) : ambush(rider, prey));
  const hunt = arena.elapsed < 2.5 ? 0 : mode.hunt;
  let best = 0, bestScore = -Infinity, bestDistance = 0, ahead = null;
  for (const angle of ANGLES) {
    const [dx, dz] = forward(rider.heading + angle);
    const hit = cast(arena, rider, rider.x, rider.z, dx, dz, mode.sight);
    ahead ||= hit;
    const clear = crossing(arena, rider, dx, dz, hit.distance);
    const room = roomBeyond(arena, rider, rider.heading + angle, clear, mode.sight);
    const score = clear / mode.sight * 3 + room * 1.4
      + Math.cos(wanted - angle) * hunt - Math.abs(angle) * .2 - (clear < 16 ? 3 : 0)
      + random() * mode.noise;
    if (score <= bestScore) continue;
    bestScore = score;
    best = angle;
    bestDistance = clear;
  }
  rider.input.steer = clamp(best * 2.2, -1, 1);
  rider.input.brake = ahead.distance < 20 && best !== 0;
  rider.input.boost = !best && ahead.distance > mode.sight * .73 && rider.energy > 35 && random() < mode.boost;
  rider.input.leap = ahead.owner >= 0 && ahead.distance < rider.speed * .4 && bestDistance < 24
    && rider.energy >= LEAP.cost && random() < mode.leap;
  rider.input.use = chooseSlot(arena, rider, prey, { mode, random, ahead, trapped: bestDistance < 16 });
  return rider.input;
}
