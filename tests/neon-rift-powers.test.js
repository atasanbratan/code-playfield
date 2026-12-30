import test from 'node:test';
import assert from 'node:assert/strict';
import { Arena } from '../games/neon-rift/src/sim/arena.js';
import { idle } from '../games/neon-rift/src/sim/rider.js';
import { ENERGY, STEP } from '../games/neon-rift/src/sim/rules.js';
import { KINDS, POWERS, SLOTS } from '../games/neon-rift/src/sim/powers.js';

// The player rides up the middle; one parked rival waits at a chosen place.
function duel(power, x, z, energy = ENERGY.max) {
  const arena = new Arena(), [player] = arena.riders;
  arena.riders.length = 2;
  arena.cells = [];
  arena.mode = { ...arena.mode, pace: 0 };
  const rival = Object.assign(arena.riders[1], { x, z, speed: 1e-6, think: Infinity, energy, powers: [] });
  player.powers = [power];
  return { arena, player, rival };
}

function run(arena, seconds, input = {}) {
  const events = [];
  for (let i = 0; i < seconds / STEP && !arena.result; i++) {
    events.push(...arena.step({ ...idle(), ...(i ? {} : input) }));
  }
  return events;
}

const wallAt = z => [-20, 20].flatMap((x, i) => i ? Array.from({ length: 27 }, (_, n) => ({ x: n * 1.5 - 18.5, z }))
  : [{ x, z, gap: true }]);

test('fire costs a strong rival energy and shatters a weak one', () => {
  const strong = duel('fire', 0, 20);
  run(strong.arena, .7, { use: 0 });
  assert.ok(strong.rival.alive);
  assert.ok(strong.rival.energy < ENERGY.max - POWERS.fire.damage + 10);
  assert.equal(strong.player.powers.length, 0);
  const weak = duel('fire', 0, 20, 10);
  const crash = run(weak.arena, .7, { use: 0 }).find(event => event.type === 'crash');
  assert.deepEqual([crash.rider, crash.by, crash.cause], [1, 0, 'fire']);
  assert.equal(weak.arena.result.won, true);
});

test('fire burns a hole that the rider can use', () => {
  const { arena, player, rival } = duel('fire', 20.5, 40);
  rival.trail = wallAt(40);
  run(arena, 1.4, { use: 0 });
  assert.ok(player.alive);
  assert.ok(player.z < 35);
});

test('a shield breaks one wall, then it is gone', () => {
  const { arena, player, rival } = duel('shield', 20.5, 35);
  rival.trail = [...wallAt(55), ...wallAt(35)];
  const events = run(arena, 2, { use: 0 }).map(event => event.type);
  assert.ok(events.includes('block'));
  assert.ok(player.z < 50);
  assert.equal(player.alive, false);
});

test('a shield turns the bike along the arena edge instead of losing it', () => {
  const { arena, player } = duel('shield', 80, 80);
  Object.assign(player, { x: 40, z: -100 });
  run(arena, .6, { use: 0 });
  assert.ok(player.alive);
});

test('a seeker curves to a rival off to the side, and a shield stops it', () => {
  for (const shield of [0, 5]) {
    const { arena, rival } = duel('seeker', 30, 20);
    rival.shield = shield;
    const events = run(arena, 1.2, { use: 0 }).map(event => event.type);
    assert.ok(events.includes(shield ? 'block' : 'hit'));
    assert.ok(!events.includes(shield ? 'hit' : 'block'));
  }
});

test('a mine waits behind its owner and ignores a leaping rider', () => {
  for (const y of [0, 3]) {
    const { arena, rival } = duel('mine', 60, -60);
    run(arena, .5, { use: 0 });
    const [mine] = arena.shots;
    assert.equal(mine.kind, 'mine');
    Object.assign(rival, { x: mine.x, z: mine.z, y });
    assert.equal(arena.step().some(event => event.type === 'hit'), !y);
  }
});

test('a pulse hits only nearby rivals and clears walls', () => {
  const { arena, player, rival } = duel('pulse', 15, 80);
  rival.trail = wallAt(75);
  assert.ok(arena.step({ ...idle(), use: 0 }).some(event => event.type === 'hit'));
  run(arena, .5);
  assert.ok(player.alive);
  const far = duel('pulse', 60, -60);
  assert.ok(!far.arena.step({ ...idle(), use: 0 }).some(event => event.type === 'hit'));
});

test('cells give the power they show, up to three, and an empty slot does nothing', () => {
  const { arena, player } = duel('fire', 60, -60);
  player.powers = [];
  for (const kind of KINDS.slice(0, SLOTS + 1)) {
    arena.cells = [{ x: player.x, z: player.z, wait: 0, kind }];
    arena.step({ ...idle(), use: 2 });
  }
  assert.equal(player.powers.length, SLOTS);
  arena.cells = [];
  player.powers = ['fire'];
  arena.step({ ...idle(), use: 2 });
  assert.deepEqual(player.powers, ['fire']);
});
