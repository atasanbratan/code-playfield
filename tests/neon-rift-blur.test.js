import test from 'node:test';
import assert from 'node:assert/strict';
import { SPEED } from '../games/neon-rift/src/sim/rules.js';
import { CameraRig } from '../games/neon-rift/src/view/camera.js';
import { motion } from '../games/neon-rift/src/view/finish.js';

const ride = { shot: 'ride', apothem: 90, intro: null, rider: { steer: 1, speed: SPEED.boost } };
const pose = heading => ({ x: 0, y: 0, z: 0, heading });

test('blur grows with speed and turning, has a limit, and is off for still shots and calm mode', () => {
  const cruise = motion(SPEED.cruise, 0, false), boost = motion(SPEED.boost, 2, false);
  assert.ok(boost.rush > 0 && boost.swing > 0);
  assert.deepEqual(cruise, { rush: 0, swing: 0 });
  assert.equal(motion(SPEED.brake, 0, false).rush, 0);
  assert.ok(motion(500, -500, false).rush <= 1.2 && motion(500, -500, false).swing >= -.03);
  assert.deepEqual(motion(SPEED.boost, 3, true), { rush: 0, swing: 0 });
});

test('the camera reports how fast it turns, holds it while paused and stays still in the opening sweep', () => {
  const rig = new CameraRig(false);
  rig.update({ ...ride, pose: pose(.2) }, 1 / 60);
  const turning = rig.swing;
  assert.ok(turning > 0 && Number.isFinite(turning));
  rig.update({ ...ride, pose: pose(.2) }, 0);
  assert.equal(rig.swing, turning);
  rig.update({ ...ride, pose: pose(1), intro: 1 }, 1 / 60);
  assert.equal(rig.swing, 0);
});
