import test from 'node:test';
import assert from 'node:assert/strict';
import { Badges, plateSize } from '../games/neon-rift/src/view/badges.js';

const pen = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => pen }) };
globalThis.Path2D = class {};
globalThis.innerHeight = 720;
const eye = { x: 0, y: 4, z: 30 };
const poses = [0, 1, 2].map(x => ({ x: x * 5, y: 0, z: 0 }));
const crew = () => [['fire'], ['shield', 'seeker'], []].map(powers => ({ alive: true, powers }));

test('plates show what living rivals carry, and never the player or an empty rival', () => {
  const badges = new Badges(poses), riders = crew(), [first, second] = badges.plates;
  assert.equal(badges.plates.length, 2);
  badges.update(riders, eye, true);
  assert.deepEqual([first.visible, second.visible], [true, false]);
  assert.equal(first.position.x, 5);
  assert.equal(first.scale.x, first.scale.y * 2);
  const before = first.material.map;
  riders[1].powers = ['pulse'];
  badges.update(riders, eye, true);
  assert.notEqual(first.material.map, before);
  riders[1].alive = false;
  badges.update(riders, eye, true);
  assert.equal(first.visible, false);
  badges.update(crew(), eye, false);
  assert.equal(first.visible, false);
});

test('plates stay readable far away and are larger on small screens', () => {
  assert.ok(plateSize(100, 720) > plateSize(20, 720));
  assert.ok(plateSize(20, 390) > plateSize(20, 720));
});
