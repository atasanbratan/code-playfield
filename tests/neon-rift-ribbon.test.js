import test from 'node:test';
import assert from 'node:assert/strict';
import { Ribbon } from '../games/neon-rift/src/view/ribbon.js';

const pose = { x: 0, y: 0, z: 0, heading: 0, lean: 0 };
const trail = newest => [6, 4.5, 3].map(z => ({ x: 0, z, gap: z === 6 })).concat({ x: 0, z: newest, gap: false });

// Each point writes four corners: foot and top on the right, then top and foot on the left.
function draw(rider, at = pose) {
  const ribbon = new Ribbon();
  ribbon.update({ alive: true, ...rider }, at, 0);
  const quads = ribbon.geometry.drawRange.count / 18, { position, place } = ribbon;
  return Array.from({ length: quads + 1 }, (_, i) => ({ along: place.array[i * 8], z: position.array[i * 12 + 2],
    foot: (position.array[i * 12] + position.array[i * 12 + 9]) / 2, top: position.array[i * 12 + 4],
    topX: (position.array[i * 12 + 3] + position.array[i * 12 + 6]) / 2 }));
}

test('the wall starts at the rear wheel and never folds ahead of it', () => {
  for (const newest of [1.9, 1.5, .6]) {
    const points = draw({ trail: trail(newest) }), start = points.at(-1);
    assert.equal(start.z, 1.5);
    assert.equal(start.along, 0);
    for (let i = 1; i < points.length; i++) {
      assert.ok(points[i].z < points[i - 1].z && points[i].along < points[i - 1].along);
    }
  }
});

test('the start leans with the bike while older wall stands straight', () => {
  const points = draw({ trail: [{ x: 0, z: 9, gap: true }, ...trail(1.9)] }, { ...pose, lean: .6 });
  assert.ok(Math.abs(points.at(-1).foot) < 1e-6);
  assert.ok(points.at(-1).topX > .4);
  assert.equal(Math.abs(points[0].topX), 0);
  assert.ok(points[0].top > points.at(-1).top);
});

test('a fallen rider keeps a wall that is measured from its last point', () => {
  const points = draw({ alive: false, trail: trail(1.5) });
  assert.deepEqual(points.map(point => point.along), [4.5, 3, 1.5, 0]);
});
