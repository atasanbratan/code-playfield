import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../shared/vendor/three-0.188.0/three.module.js';
import { GARAGE } from '../games/neon-rift/src/garage.js';
import { dressBike, makeBike } from '../games/neon-rift/src/view/bike.js';

const looks = GARAGE.bike.flatMap((_, bike) => GARAGE.suit.flatMap((_, suit) =>
  GARAGE.helmet.map((_, helmet) => ({ bike, suit, helmet }))));
const named = look => Object.entries(look).map(([kind, index]) => GARAGE[kind][index].name).join(' + ');

test('every bike, rider and helmet fit together and stand on the ground', () => {
  const group = makeBike(), checked = new Set(), models = new Set();
  for (const look of looks) {
    dressBike(group, look);
    models.add(group.children.map(mesh => mesh.geometry.uuid).join());
    for (const { geometry } of group.children) {
      if (checked.has(geometry)) continue;
      checked.add(geometry);
      const { position, normal, color } = geometry.attributes;
      assert.ok([...position.array, ...normal.array].every(Number.isFinite), named(look) + ' has broken corners');
      assert.equal(color.count, position.count, named(look) + ' has unpainted corners');
    }
    const { min, max } = new T.Box3().setFromObject(group, true);
    assert.ok(Math.abs(min.y) < .02, named(look) + ' stands at ' + min.y);
    assert.ok(max.z < 2.1 && min.z > -2.1 && max.x < .7 && max.y < 2.3, named(look) + ' is too big');
  }
  assert.equal(models.size, 5 * 2 * 3);
});

test('two riders with the same look share shapes but not their light', () => {
  const [one, two] = [makeBike(), makeBike()];
  for (const group of [one, two]) dressBike(group, looks.at(-1));
  const lit = group => group.children.filter(mesh => mesh.material === group.userData.glow).length;
  one.children.forEach((mesh, i) => assert.equal(mesh.geometry, two.children[i].geometry));
  assert.notEqual(one.userData.glow, two.userData.glow);
  assert.ok(lit(one) === 2 && lit(two) === 2, 'bike and rider lights follow the rider color');
});
