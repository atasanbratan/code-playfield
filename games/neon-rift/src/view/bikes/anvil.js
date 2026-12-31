import { paint } from '../geometry.js';
import { halo, slab, slabs, trace, wheel } from '../parts.js';

const R = .67, AXLE = 1.07, INK = 0x07090d, STEEL = 0x59636d;
const tyre = [[.4, .12], [.44, .2], [.47, .235], [.6, .235], [.645, .2], [R, .1]];
const hub = [[.03, .1], [.2, .12], [.36, .07], [.4, .13]];
const plate = [[-.5, .5], [-.7, .84], [-.42, .98], [.16, .92], [.5, 1.1], [.62, .9], [.38, .42], [.02, .25],
  [-.32, .27]];
const cowl = [[.3, .98], [.56, 1.3], [1.02, 1.45], [1.5, 1.34], [1.84, .98], [1.62, 1.12], [1.32, 1.3], [.98, 1.37],
  [.66, 1.16]];
const spike = [[-.5, .98], [-.72, 1.24], [-1.12, 1.4], [-1.86, 1.52], [-1.6, 1.3], [-1.3, 1.31], [-.98, 1.33],
  [-.7, 1.1]];
const core = [[-.6, .62], [-.72, 1], [-.3, 1.08], [.6, 1.2], [.52, .62], [.2, .36], [-.3, .36]];

// Flat bevelled armour with sharp corners, over wide tyres with solid hubs.
export const anvil = {
  color: 0x56616c, metalness: .7, roughness: .34,
  seat: [.08, -.05],
  body: () => [paint(wheel(-AXLE, tyre), INK), paint(wheel(AXLE, tyre), INK),
    ...[-AXLE, AXLE].map(z => paint(wheel(z, hub).translate(0, R - .4, 0), STEEL)),
    paint(slab(core, 0, .36, .03), INK), ...slabs(plate, .225, .05), slab(cowl, 0, .44, .03),
    ...slabs(spike, .2, .05), paint(slab(spike.map(([f, y]) => [f * .92 - .02, y - .05]), 0, .3), INK),
    ...slabs([[-.12, .44], [-.22, .74], [.14, .72], [.26, .56], [.12, .4]], .262, .03, .012)
      .map(part => paint(part, INK))],
  lights: () => [...[-AXLE, AXLE].flatMap(z => halo(R, z, .24, .485, .54, 3, .34)),
    ...trace([[-.32, .27], [-.5, .5], [-.7, .84], [-.42, .98], [.16, .92], [.5, 1.1]], .272),
    ...trace([[.5, 1.1], [.62, .9], [.38, .42]], .276, .05),
    ...trace([[.38, .42], [.02, .25], [-.32, .27]], .272),
    ...trace([[.56, 1.29], [1.02, 1.44], [1.5, 1.33], [1.82, 1]], .254),
    ...trace([[-.72, 1.23], [-1.12, 1.39], [-1.84, 1.51], [-1.6, 1.31]], .25),
    ...trace([[-.1, .47], [-.18, .7], [.11, .68]], .295, .012)]
};
