import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { loft, pair, skin } from './loft.js';
import { paint } from './geometry.js';
import { peg } from './riders/boot.js';

// Pieces that every bike is built from. Bikes face -z and stand on y = 0.

// A body of revolution standing on the ground, from [radius, half width] pairs going outwards.
export function wheel(z, profile) {
  const half = profile.map(([radius, x]) => new T.Vector2(radius, x));
  const back = profile.toReversed().map(([radius, x]) => new T.Vector2(radius, -x));
  const height = Math.max(...profile.map(([radius]) => radius));
  return new T.LatheGeometry([...half, ...back, half[0]], 56).rotateZ(Math.PI / 2).translate(0, height, z);
}

// A flat light ring on both sides of a wheel, cut into plates with small gaps.
export function halo(y, z, x, inner, outer, plates = 1, gap = .07, start = .2) {
  const step = Math.PI * 2 / plates, open = plates > 1 ? gap : 0;
  return [x, -x].flatMap(side => Array.from({ length: plates }, (_, i) =>
    new T.RingGeometry(inner, outer, Math.max(3, Math.round(64 / plates)), 1, start + i * step, step - open)
      .rotateY(Math.sign(side) * Math.PI / 2).translate(side, y, z)));
}

// Sections of a mudguard following a wheel between two angles; 90 is straight up, 180 is backwards.
export function guard(y, z, reach, from, to, width) {
  return loft(Array.from({ length: 7 }, (_, i) => {
    const t = i / 6, angle = (from + (to - from) * t) * Math.PI / 180, slim = .45 + .55 * Math.sin(t * Math.PI);
    return [0, y + Math.sin(angle) * reach, z - Math.cos(angle) * reach, width * slim, .045 * slim + .01];
  }), .7);
}

const bar = (from, to, radius) => skin(loft([[...from, radius, radius], [...to, radius, radius]]), 2, 10);

// Handlebars and footpegs exactly where the rider's hands and feet are, for a seat moved by [up, back].
export function controls([up, back]) {
  const steel = part => pair(paint(part, 0x586473)), at = (x, y, z) => [x, y + up, z + back];
  return [...steel(bar(at(.1, .98, -.72), at(.34, .823, -.918), .03)),
    ...steel(bar(at(.33, .823, -.918), at(.49, .823, -.918), .026)),
    ...steel(bar(at(.12, ...peg), at(.487, ...peg), .034))];
}

// A flat plate with sharp bevelled edges, drawn from the side as [forward, height] corners.
export function slab(corners, x, depth, bevel = .02) {
  const shape = new T.Shape(corners.map(([forward, y]) => new T.Vector2(forward, y)));
  return new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel,
    bevelSegments: 1 }).translate(0, 0, x - depth / 2).rotateY(Math.PI / 2);
}

export const slabs = (corners, x, depth, bevel) => [x, -x].map(side => slab(corners, side, depth, bevel));

// Straight light strips along a line of [forward, height] corners, on both sides of the bike.
export function trace(corners, x, width = .018) {
  return corners.slice(1).flatMap(([forward, y], i) => {
    const [a, b] = corners[i], length = Math.hypot(forward - a, y - b) + width * .8;
    return [x, -x].map(side => new T.BoxGeometry(length, width, .012).rotateZ(Math.atan2(y - b, forward - a))
      .translate((a + forward) / 2, (b + y) / 2, side).rotateY(Math.PI / 2));
  });
}
