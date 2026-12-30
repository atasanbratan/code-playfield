import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Arena } from '../games/neon-rift/src/sim/arena.js';
import { idle } from '../games/neon-rift/src/sim/rider.js';
import { cast, edgeDistance, segmentHit } from '../games/neon-rift/src/sim/cast.js';
import { ENERGY, LEAP, MODE, STEP, TARGET_WINS } from '../games/neon-rift/src/sim/rules.js';
import { SECTORS } from '../games/neon-rift/src/sim/sectors.js';

const seeded = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

// A quiet arena: the rivals are parked far away so only the player matters.
function solo(options) {
  const arena = new Arena(options);
  arena.riders.length = 2;
  Object.assign(arena.riders[1], { x: 100, z: -100, speed: 1e-6, think: Infinity });
  arena.mode = { ...arena.mode, pace: 0 };
  arena.cells = [];
  return arena;
}

function wall(arena, points) {
  arena.riders[1].trail = points.map(([x, z], i) => ({ x, z, gap: !i }));
  Object.assign(arena.riders[1], { x: points.at(-1)[0], z: points.at(-1)[1] });
}

function run(arena, seconds, input = {}) {
  const events = [];
  for (let i = 0; i < seconds / STEP && !arena.result; i++) events.push(...arena.step({ ...idle(), ...input }));
  return events;
}

test('rays report the first segment they meet and ignore segments behind', () => {
  assert.equal(segmentHit(0, 0, 0, -1, -5, -10, 5, -10), 10);
  assert.equal(segmentHit(0, 0, 0, 1, -5, -10, 5, -10), Infinity);
  assert.equal(segmentHit(0, 0, 0, -1, 1, -10, 5, -10), Infinity);
});

test('every sector starts all riders and energy cells in open space', () => {
  SECTORS.forEach((sector, index) => {
    const arena = new Arena({ sector: index });
    assert.equal(arena.riders.length, sector.rivals + 1);
    for (const { x, z } of [...arena.riders, ...arena.cells]) {
      assert.ok(edgeDistance(sector.sides, sector.apothem, x, z) < -5, sector.name);
      assert.ok(sector.boxes.every(([bx, bz, w, d]) => Math.abs(x - bx) > w / 2 || Math.abs(z - bz) > d / 2));
    }
  });
});

test('steering is smooth and braking turns tighter than boosting', () => {
  const turned = input => {
    const arena = solo();
    run(arena, .6, { steer: 1, ...input });
    return arena.riders[0].heading;
  };
  assert.ok(turned({ brake: true }) > turned({}));
  assert.ok(turned({}) > turned({ boost: true }));
  assert.ok(turned({ boost: true }) > 0);
});

test('a steep hit on a light wall shatters the player and ends the round', () => {
  const arena = solo();
  wall(arena, [[-20, 60], [20, 60]]);
  const crash = run(arena, 2).find(event => event.type === 'crash');
  assert.equal(crash.rider, 0);
  assert.equal(crash.by, 1);
  assert.deepEqual(arena.result, { won: false, match: false });
  assert.deepEqual(arena.scores, [0, 1]);
});

test('leaping clears a light wall, costs energy and leaves a gap', () => {
  const arena = solo(), player = arena.riders[0];
  wall(arena, [[-20, 60], [20, 60]]);
  const before = player.energy;
  const events = [...run(arena, .25), ...arena.step({ ...idle(), leap: true }), ...run(arena, 1)];
  assert.ok(player.alive);
  assert.ok(player.z < 55);
  assert.ok(player.energy < before - LEAP.cost + 10);
  assert.deepEqual(events.map(event => event.type), ['leap', 'land']);
  assert.ok(player.trail.slice(1).some(point => point.gap));
  player.energy = LEAP.cost - 1;
  arena.step({ ...idle(), leap: true });
  assert.equal(player.y, 0);
});

test('a shallow touch scrapes for energy, but an empty bike shatters', () => {
  for (const energy of [ENERGY.max, 0]) {
    const arena = solo(), player = arena.riders[0];
    player.heading = Math.PI / 2 - .2;
    Object.assign(player, { x: -30, z: 40, energy });
    wall(arena, [[-60, 36], [60, 36]]);
    const events = run(arena, .8).map(event => event.type);
    assert.equal(player.alive, energy > 0);
    assert.ok(events.includes(energy ? 'scrape' : 'crash'));
  }
});

test('riding beside a light wall charges faster than riding in the open', () => {
  const open = solo(), close = solo();
  wall(close, [[3, 100], [3, -60]]);
  run(open, 1);
  run(close, 1);
  assert.ok(close.riders[0].energy > open.riders[0].energy + 10);
});

test('energy cells refill, then need time to return', () => {
  const arena = solo(), player = arena.riders[0];
  arena.cells = [{ x: 0, z: 48, wait: 0 }];
  Object.assign(player, { z: 52, energy: 10 });
  assert.ok(run(arena, .2).some(event => event.type === 'cell'));
  assert.ok(player.energy >= 10 + ENERGY.cell);
  assert.ok(arena.cells.some(cell => cell.wait > 0));
});

test('the player scores by outliving every rival and three rounds win the match', () => {
  const arena = new Arena();
  for (let round = 1; round <= TARGET_WINS; round++) {
    arena.riders.slice(1).forEach(rider => arena.crash(rider, 0));
    arena.step();
    assert.deepEqual(arena.result, { won: true, match: round === TARGET_WINS });
    if (round < TARGET_WINS) arena.reset();
  }
  assert.equal(arena.kills, SECTORS[0].rivals * TARGET_WINS);
  assert.deepEqual(arena.step(), []);
});

test('rivals steer away from a wall across their path', () => {
  const arena = new Arena({ mode: 'elite', random: seeded(5) }), rival = arena.riders[1];
  arena.riders.length = 2;
  Object.assign(arena.riders[0], { x: 0, z: 105 });
  const hit = cast(arena, rival, rival.x, rival.z, 0, -1, 200);
  assert.equal(hit.owner, -1);
  Object.assign(rival, { heading: 0, z: -80 });
  for (let i = 0; i < 90; i++) arena.step({ ...idle(), brake: true, steer: 1 });
  assert.ok(rival.alive);
});

test('a skilled rival dodges an exact head-on approach', () => {
  const arena = new Arena({ mode: 'elite', random: () => .5 });
  arena.riders.length = 2;
  Object.assign(arena.riders[1], { x: 0, z: -80 });
  for (let i = 0; i < 180; i++) arena.step(idle());
  assert.ok(arena.riders[1].alive);
});

for (const mode of Object.keys(MODE)) {
  test('all sectors finish on their own in ' + mode, () => {
    SECTORS.forEach((_, sector) => {
      const arena = new Arena({ sector, mode, demo: true, random: seeded(77 + sector) });
      while (!arena.result && arena.elapsed < 130) arena.step();
      assert.ok(arena.result, SECTORS[sector].name);
      assert.ok(arena.riders.every(rider => Number.isFinite(rider.x + rider.z + rider.heading + rider.energy)));
    });
  });
}

test('Neon Rift uses the shared engine and verified offline audio, not a second service worker', async () => {
  const pack = JSON.parse(await readFile('pwa/catalog/neon-rift.txt', 'utf8'));
  const orbital = JSON.parse(await readFile('pwa/catalog/orbital-shield.txt', 'utf8'));
  const shared = pack.files.filter(([path]) => path.startsWith('shared/vendor/three-0.188.0/'));
  assert.equal(shared.length, 2);
  for (const file of shared) assert.deepEqual(file, orbital.files.find(([path]) => path === file[0]));
  assert.ok(pack.files.every(([path]) => !path.endsWith('/sw.js')));
  const audio = Buffer.from(await readFile('games/neon-rift/assets/night-drive.txt', 'utf8'), 'base64');
  assert.equal(createHash('sha256').update(audio).digest('hex'),
    '3610ce790c177578cfedf511d9ea7e6078085b76141bb10a558226dcc678877a');
});
