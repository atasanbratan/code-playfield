import { ENERGY, LEAP, STEP, angleBetween, clamp, forward } from './rules.js';
import { cast } from './cast.js';

// Damage is taken from energy. A rider without enough energy left shatters.
export const POWERS = {
  fire: { damage: 40, burn: 5, reach: 2.4, speed: 135, life: 1.5 },
  shield: { seconds: 7 },
  seeker: { damage: 50, burn: 4, reach: 2.4, speed: 84, life: 5, turn: 2.8 },
  mine: { damage: 60, burn: 7, reach: 4, speed: 0, life: 22 },
  pulse: { damage: 35, burn: 15, reach: 27 }
};
export const KINDS = Object.keys(POWERS);
export const SLOTS = 3;

// Opens a hole in every light wall near a point.
export function burnWalls(arena, x, z, radius) {
  for (const rider of arena.riders) {
    const near = rider.trail.filter(point => !point.gap && Math.hypot(point.x - x, point.z - z) < radius);
    for (const point of near) point.gap = true;
    if (near.length) arena.emit('burn', rider, { points: near });
  }
}

export function absorb(arena, rider) {
  if (rider.shield <= 0) return false;
  rider.shield = 0;
  // A moment without contact lets the bike clear whatever the shield just broke.
  rider.ghost = .35;
  arena.emit('block', rider);
  return true;
}

function hurt(arena, rider, kind, owner) {
  if (rider.ghost > 0 || absorb(arena, rider)) return;
  const { damage } = POWERS[kind];
  arena.emit('hit', rider, { kind, by: owner });
  if (rider.energy < damage) {
    arena.crash(rider, owner, kind);
    return;
  }
  rider.energy -= damage;
  rider.speed = Math.max(18, rider.speed * .5);
}

// Rivals hunt the player; the player's seeker takes the rival that is nearest and most in front.
function pickTarget(arena, rider) {
  if (rider.id) return 0;
  const cost = other => Math.hypot(other.x - rider.x, other.z - rider.z)
    * (1 + Math.abs(angleBetween(rider.heading, bearing(rider, other))));
  const rivals = arena.riders.filter(other => other.id && other.alive);
  return rivals.sort((a, b) => cost(a) - cost(b))[0]?.id ?? 0;
}

export const bearing = (from, to) => Math.atan2(to.x - from.x, from.z - to.z);

export function usePower(arena, rider, slot) {
  const kind = rider.powers[slot];
  if (!kind) return;
  rider.powers.splice(slot, 1);
  arena.emit('power', rider, { kind });
  if (kind === 'shield') rider.shield = POWERS.shield.seconds;
  else if (kind === 'pulse') pulse(arena, rider);
  else {
    const [dx, dz] = forward(rider.heading), offset = kind === 'mine' ? -4 : 2.5;
    const x = rider.x + dx * offset, z = rider.z + dz * offset;
    arena.shots.push({ kind, owner: rider.id, x, z, prevX: x, prevZ: z, heading: rider.heading, age: 0,
      target: pickTarget(arena, rider) });
  }
}

function pulse(arena, rider) {
  const { reach, burn } = POWERS.pulse;
  burnWalls(arena, rider.x, rider.z, burn);
  for (const other of arena.riders) {
    const near = Math.hypot(other.x - rider.x, other.z - rider.z) < reach;
    if (other !== rider && other.alive && near) hurt(arena, other, 'pulse', rider.id);
  }
}

// Returns true while the shot is still flying or waiting.
function moveShot(arena, shot) {
  const power = POWERS[shot.kind], target = arena.riders[shot.target];
  shot.age += STEP;
  shot.prevX = shot.x;
  shot.prevZ = shot.z;
  if (power.turn && target.alive) {
    const limit = power.turn * STEP;
    shot.heading += clamp(angleBetween(shot.heading, bearing(shot, target)), -limit, limit);
  }
  // Leaping clears shots and mines as well as walls.
  const victim = arena.riders.find(rider => rider.alive && rider.id !== shot.owner && rider.y < LEAP.clear
    && Math.hypot(rider.x - shot.x, rider.z - shot.z) < power.reach);
  if (victim) {
    burnWalls(arena, shot.x, shot.z, power.burn);
    hurt(arena, victim, shot.kind, shot.owner);
    return false;
  }
  if (!power.speed) return shot.age < power.life;
  const [dx, dz] = forward(shot.heading), distance = power.speed * STEP;
  const hit = cast(arena, arena.riders[shot.owner], shot.x, shot.z, dx, dz, distance);
  shot.x += dx * hit.distance;
  shot.z += dz * hit.distance;
  if (hit.owner === null) return shot.age < power.life;
  if (hit.owner >= 0) burnWalls(arena, shot.x, shot.z, power.burn);
  return false;
}

export function moveShots(arena) {
  arena.shots = arena.shots.filter(shot => moveShot(arena, shot));
}

export function takeCell(arena, rider, cell) {
  rider.energy = Math.min(ENERGY.max, rider.energy + ENERGY.cell);
  const kind = rider.powers.length < SLOTS ? cell.kind : null;
  if (kind) rider.powers.push(kind);
  arena.emit('cell', rider, { kind });
  cell.kind = randomKind(arena);
}

export const randomKind = arena => KINDS[Math.floor(arena.random() * KINDS.length)];
