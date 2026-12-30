import test from 'node:test';
import assert from 'node:assert/strict';
import { BIKES } from '../games/neon-rift/src/garage.js';
import { dressBike, makeBike } from '../games/neon-rift/src/view/bike.js';

test('every bike in the menu has its own complete model that stands on the ground', () => {
  const bike = makeBike(), seen = new Set();
  BIKES.forEach(({ name }, index) => {
    dressBike(bike, index);
    const [body, , lights] = bike.children;
    for (const { geometry } of [body, lights]) {
      const { position, normal, color } = geometry.attributes;
      assert.ok([...position.array, ...normal.array].every(Number.isFinite), name + ' has broken corners');
      assert.equal(color.count, position.count, name + ' has unpainted corners');
      seen.add(geometry);
    }
    body.geometry.computeBoundingBox();
    const { min, max } = body.geometry.boundingBox;
    assert.ok(Math.abs(min.y) < .02, name + ' stands at ' + min.y);
    assert.ok(max.z < 2.1 && min.z > -2.1 && max.x < .7, name + ' is too big');
  });
  assert.equal(seen.size, BIKES.length * 2);
});
