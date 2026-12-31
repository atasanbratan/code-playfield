import test from 'node:test';
import assert from 'node:assert/strict';
import { Tilt, tiltSteer } from '../games/neon-rift/src/ui/tilt.js';

const LEFT = 90, RIGHT = 270;

test('a level phone rides straight, however far it leans back', () => {
  for (const gamma of [-89, -60, -30, 0]) assert.equal(Math.abs(tiltSteer({ beta: 0, gamma }, LEFT, 50)), 0);
  for (const gamma of [89, 60, 30, 0]) assert.equal(Math.abs(tiltSteer({ beta: 0, gamma }, RIGHT, 50)), 0);
  assert.equal(Math.abs(tiltSteer({ beta: 2, gamma: -60 }, LEFT, 50)), 0);
});

test('dipping the right edge steers right in both sideways positions', () => {
  // The top of the phone points left at 90 degrees, so raising the top dips the right edge.
  assert.ok(tiltSteer({ beta: 15, gamma: -60 }, LEFT, 50) > .4);
  assert.ok(tiltSteer({ beta: -15, gamma: -60 }, LEFT, 50) < -.4);
  assert.ok(tiltSteer({ beta: -15, gamma: 60 }, RIGHT, 50) > .4);
  assert.ok(tiltSteer({ beta: 15, gamma: 60 }, RIGHT, 50) < -.4);
});

test('more strength needs less turning and steering never passes the limit', () => {
  const pose = { beta: 10, gamma: -45 }, by = strength => tiltSteer(pose, LEFT, strength);
  assert.ok(by(0) < by(50) && by(50) < by(100));
  assert.equal(tiltSteer({ beta: 80, gamma: -45 }, LEFT, 100), 1);
  assert.equal(tiltSteer({ beta: -80, gamma: -45 }, LEFT, 0), -1);
});

function phone(requestPermission) {
  const page = new EventTarget();
  page.orientation = LEFT;
  page.DeviceOrientationEvent = { requestPermission };
  page.move = (beta, gamma) => page.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma }));
  globalThis.window = page;
  return page;
}

test('tilt starts with the first movement and stops cleanly', async () => {
  const page = phone(), tilt = new Tilt(), started = [tilt.start(), tilt.start()];
  await new Promise(resolve => setImmediate(resolve));
  page.move(20, -60);
  assert.deepEqual(await Promise.all(started), [true, true]);
  assert.ok(tilt.steer > .5);
  tilt.stop();
  page.move(20, -60);
  assert.equal(tilt.steer, 0);
});

test('a refused question or a phone without a sensor falls back', async t => {
  phone(async () => 'denied');
  assert.equal(await new Tilt().start(), false);
  phone(async () => { throw new Error('Not from a tap'); });
  assert.equal(await new Tilt().start(), false);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const page = phone(async () => 'granted'), started = new Tilt().start();
  await new Promise(resolve => setImmediate(resolve));
  page.move(null, null);
  t.mock.timers.tick(1000);
  assert.equal(await started, false);
});
