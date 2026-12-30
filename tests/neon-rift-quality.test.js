import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, Quality } from '../games/neon-rift/src/view/quality.js';

function play(quality, frames, seconds) {
  for (let i = 0; i < frames; i++) quality.measure(typeof seconds === 'function' ? seconds(quality.step) : seconds);
  return quality.step;
}

test('smooth frames and tab switches keep full quality', () => {
  assert.equal(play(new Quality(() => {}), 900, 1 / 60), 0);
  assert.equal(play(new Quality(() => {}), 900, 3), 0);
});

test('a slow graphics card steps down until it is smooth', () => {
  let changes = 0;
  const quality = new Quality(() => changes++);
  assert.equal(play(quality, 2000, step => [1 / 30, 1 / 42, 1 / 60][step]), 2);
  assert.equal(changes, 2);
  assert.equal(play(new Quality(() => {}), 9000, step => 1 / (10 + step * 5)), LEVELS.length - 1);
});

test('a fixed 30 fps limit does not lower quality', () => {
  const quality = new Quality(() => {});
  assert.equal(play(quality, 2000, 1 / 30), 0);
  assert.equal(quality.settled, true);
});

test('one step without gain does not stop the search', () => {
  const quality = new Quality(() => {});
  assert.equal(play(quality, 2000, step => [1 / 35, 1 / 35, 1 / 60][step]), 2);
});
