import test from 'node:test';
import assert from 'node:assert/strict';
import { Arena } from '../games/neon-rift/src/simulation.js';
import { available, chooseDirection } from '../games/neon-rift/src/ai.js';
import { SIZE, index, MODE } from '../games/neon-rift/src/constants.js';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

test('Neon Rift has four distinct occupied starts and persistent trails', () => {
  const arena = new Arena();
  assert.equal(arena.board.filter(Boolean).length, 4);
  arena.input(-1);
  arena.step();
  assert.equal(arena.riders[0].dir, 3);
  assert.equal(arena.riders[0].x, 7);
  assert.equal(arena.board[index(8, 26)], 1);
  assert.equal(arena.board[index(7, 26)], 1);
});

test('walls and trails eliminate riders', () => {
  const arena = new Arena();
  Object.assign(arena.riders[0], { x: 0, z: 22, dir: 3 });
  arena.step();
  assert.equal(arena.riders[0].alive, false);
  arena.reset();
  arena.board[index(8, 25)] = 2;
  arena.step();
  assert.equal(arena.riders[0].alive, false);
});

test('AI avoids occupied cells and flood fill respects connected space', () => {
  const arena = new Arena();
  const rider = arena.riders[1];
  arena.board[index(26, 9)] = 4;
  assert.ok([1, 3].includes(chooseDirection(rider, arena.board, arena.riders, MODE.elite, () => .5)));
  const b = new Uint8Array(SIZE * SIZE).fill(1);
  b[index(1, 1)] = b[index(2, 1)] = 0;
  assert.equal(available(b, 1, 1, 100), 2);
  assert.equal(available(b, 1, 1, 1), 1);
});

test('simultaneous head-on collisions kill both riders', () => {
  const a = new Arena();
  Object.assign(a.riders[0], { x: 10, z: 10, dir: 1 });
  Object.assign(a.riders[1], { x: 12, z: 10, dir: 3 });
  a.board.fill(0);
  a.board[index(12, 9)] = a.board[index(12, 11)] = 1;
  a.step();
  assert.equal(a.riders[0].alive, false);
  assert.equal(a.riders[1].alive, false);
});

test('round reset preserves score, clears input, and the third victory wins', () => {
  const a = new Arena();
  a.scores[2] = 1;
  a.input(1);
  a.step();
  a.reset();
  assert.equal(a.scores[2], 1);
  assert.equal(a.round, 2);
  assert.equal(a.queue.length, 0);
  assert.equal(a.board.filter(Boolean).length, 4);
  a.scores[0] = 2;
  a.riders.slice(1).forEach(r => r.alive = false);
  a.step();
  assert.deepEqual(a.result, { winner: 0, match: true });
});

test('30 deterministic matches terminate with monotonic occupied cells', () => {
  for (let seed = 1; seed <= 30; seed++) {
    let value = seed;
    const rng = () => (value = value * 16807 % 2147483647) / 2147483647;
    const a = new Arena('pro', rng);
    for (let i = 0; i < SIZE * SIZE && !a.result; i++) {
      if (rng() < .18) a.input(rng() < .5 ? -1 : 1);
      const n = a.board.filter(Boolean).length;
      a.step();
      assert.ok(a.result || a.board.filter(Boolean).length > n);
    }
    assert.ok(a.result);
  }
});

test('Neon Rift uses the shared engine and verified offline audio, not a second service worker', async () => {
  const pack = JSON.parse(await readFile('pwa/catalog/neon-rift.txt', 'utf8'));
  const orbital = JSON.parse(await readFile('pwa/catalog/orbital-shield.txt', 'utf8'));
  const shared = pack.files.filter(([path]) => path.startsWith('shared/vendor/three-0.188.0/'));
  assert.equal(shared.length, 2);
  for (const file of shared) assert.deepEqual(file, orbital.files.find(([path]) => path === file[0]));
  assert.ok(pack.files.some(([path]) => path.endsWith('/assets/night-drive.txt')));
  assert.ok(pack.files.every(([path]) => !path.endsWith('/sw.js')));
  const audio = Buffer.from(await readFile('games/neon-rift/assets/night-drive.txt', 'utf8'), 'base64');
  assert.equal(createHash('sha256').update(audio).digest('hex'),
    '3610ce790c177578cfedf511d9ea7e6078085b76141bb10a558226dcc678877a');
  const html = await readFile('games/neon-rift/index.html', 'utf8');
  assert.match(html, /href="..\/..\/manifest.webmanifest"/);
  assert.match(html, /src="..\/..\/pwa\/game-loading.js"/);
});
