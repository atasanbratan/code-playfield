import test from 'node:test';
import assert from 'node:assert/strict';
import { CameraRig, fitLens } from '../games/neon-rift/src/view/camera.js';

const SCREENS = { computer: 16 / 9, ultrawide: 21 / 9, tablet: 4 / 3, sideways: 844 / 390, upright: 390 / 844 };
const scene = { pose: { x: 0, y: 0, z: 0, heading: 0 }, rider: { steer: 0, speed: 60 }, apothem: 90, intro: null };

for (const [name, aspect] of Object.entries(SCREENS)) {
  test('round things stay round on a screen of this shape: ' + name, () => {
    const rig = new CameraRig(true);
    rig.resize(aspect);
    for (const shot of ['attract', 'ride', 'finale', 'result']) {
      for (let frame = 0; frame < 90; frame++) rig.update({ ...scene, shot }, 1 / 60);
      const { elements } = rig.camera.projectionMatrix;
      assert.ok(Math.abs(elements[5] / elements[0] - aspect) < 1e-6, shot);
    }
  });
}

test('the view to the side is never wide enough to bend the picture', () => {
  for (const aspect of [16 / 9, 844 / 390, 21 / 9, 32 / 9]) {
    const side = Math.atan(Math.tan(fitLens(66, aspect) * Math.PI / 360) * aspect) * 360 / Math.PI;
    assert.ok(side < 101, aspect + ': ' + side);
  }
});
