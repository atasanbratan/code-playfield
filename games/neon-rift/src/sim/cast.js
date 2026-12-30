import { POINT_GAP } from './rules.js';

const OWN_SKIP = Math.ceil(7.5 / POINT_GAP);

// Distance along a unit ray to a segment, or Infinity.
export function segmentHit(x, z, dx, dz, ax, az, bx, bz) {
  const ex = bx - ax, ez = bz - az, cross = dx * ez - dz * ex;
  if (Math.abs(cross) < 1e-9) return Infinity;
  const ox = ax - x, oz = az - z;
  const distance = (ox * ez - oz * ex) / cross;
  const along = (ox * dz - oz * dx) / cross;
  return distance >= 0 && along >= 0 && along <= 1 ? distance : Infinity;
}

export function sideNormal(sides, index) {
  const angle = index / sides * Math.PI * 2 + Math.PI / 2;
  return [Math.cos(angle), Math.sin(angle)];
}

// Positive outside the arena, negative inside.
export function edgeDistance(sides, apothem, x, z) {
  let furthest = -Infinity;
  for (let i = 0; i < sides; i++) {
    const [nx, nz] = sideNormal(sides, i);
    furthest = Math.max(furthest, nx * x + nz * z - apothem);
  }
  return furthest;
}

function castRibbon(best, rider, isOwn, x, z, dx, dz) {
  const points = rider.trail, end = isOwn ? points.length - OWN_SKIP : points.length;
  for (let i = 1; i < end; i++) {
    const a = points[i - 1], b = points[i];
    if (b.gap) continue;
    const distance = segmentHit(x, z, dx, dz, a.x, a.z, b.x, b.z);
    if (distance < best.distance) take(best, distance, rider.id, b.x - a.x, b.z - a.z);
  }
  const last = points[points.length - 1];
  if (isOwn || !last || rider.y > .2) return;
  const distance = segmentHit(x, z, dx, dz, last.x, last.z, rider.x, rider.z);
  if (distance < best.distance) take(best, distance, rider.id, rider.x - last.x, rider.z - last.z);
}

function take(best, distance, owner, ex, ez) {
  const length = Math.hypot(ex, ez) || 1;
  best.distance = distance;
  best.owner = owner;
  best.tx = ex / length;
  best.tz = ez / length;
}

// Nearest solid thing ahead. Owner is a rider id, or -1 for the arena itself.
// shortcut: every ribbon segment is tested, fine for six riders; add a spatial grid beyond that.
export function cast(arena, rider, x, z, dx, dz, range, overRibbons = false) {
  const best = { distance: range, owner: null, tx: 0, tz: 0 };
  const { sides } = arena.sector;
  for (let i = 0; i < sides; i++) {
    const [nx, nz] = arena.normals[i], facing = dx * nx + dz * nz;
    if (facing <= 1e-9) continue;
    const distance = (arena.apothem - x * nx - z * nz) / facing;
    if (distance < best.distance) take(best, Math.max(0, distance), -1, -nz, nx);
  }
  for (const [ax, az, bx, bz] of arena.walls) {
    const distance = segmentHit(x, z, dx, dz, ax, az, bx, bz);
    if (distance < best.distance) take(best, distance, -1, bx - ax, bz - az);
  }
  if (!overRibbons) {
    for (const other of arena.riders) {
      if (other.alive) castRibbon(best, other, other === rider, x, z, dx, dz);
    }
  }
  return best;
}
