import { paint } from '../geometry.js';
import { loft, pair, patch, skin } from '../loft.js';
import { bar, guard, halo, wheel } from '../parts.js';

const R = .7, AXLE = 1.05, SILVER = 0x8d99a3, INK = 0x090c11;
const body = loft([[0, 1.36, 1.2, .2, .1], [0, 1.24, .82, .27, .2], [0, .92, .44, .28, .32],
  [0, .82, .08, .27, .4], [0, .88, -.28, .28, .43], [0, 1.1, -.62, .3, .32], [0, 1.34, -.98, .28, .15],
  [0, 1.4, -1.2, .2, .07]], .7);
const nose = guard(R, -AXLE, .73, 178, 38, .33), tail = guard(R, AXLE, .73, 140, -4, .33);
const drum = [[.44, .268], [.5, .283], [.6, .268], [.67, .21], [.695, .1], [R, .03]];
const dish = [[.27, .06], [.3, .1], [.4, .13], [.445, .27]];

// One smooth shell flowing over two big drums, with deep silver dishes.
export const orca = {
  color: 0x8794a0, metalness: .5, roughness: .28,
  body: () => [...[-AXLE, AXLE].map(z => paint(wheel(z, drum), INK)),
    skin(body, 48, 32), skin(nose, 36, 24), skin(tail, 36, 24),
    ...[-AXLE, AXLE].flatMap(z => [paint(wheel(z, dish).translate(0, R - .445, 0), SILVER)]),
    ...pair(paint(patch(body, [[.36, -24, 6], [.42, -30, 14], [.56, -30, 16], [.62, -20, 8]], .012, 12, .12), INK)),
    ...pair(paint(patch(body, [[.1, 50, 130], [.2, 56, 124], [.3, 62, 118]], .014, 12, .15), INK)),
    ...pair(paint(bar([.25, .84, -.84], [.35, .93, -1.08], .032), SILVER)),
    ...pair(paint(bar([.2, .5, .92], [.36, .46, 1.02], .03), SILVER))],
  lights: () => [...[-AXLE, AXLE].flatMap(z => [...halo(R, z, .29, .46, .535),
    wheel(z, [[R - .02, .016], [R + .006, .016]]).translate(0, -.006, 0)]),
  ...pair(patch(body, [[.1, 4, 12], [.3, 26, 33], [.5, 34, 40], [.72, 22, 29], [.92, 6, 16]], .008)),
  ...[nose, tail].flatMap(part => pair(patch(part, [[.06, 12, 24], [.5, 8, 15], [.94, 12, 24]], .008))),
  ...[4, -4, 4, -4, 4].flatMap((top, i) =>
    pair(patch(body, [[.4 + i * .04, -18, top], [.418 + i * .04, -18, top]], .017)))]
};
