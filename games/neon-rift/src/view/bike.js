import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { join, ring } from './geometry.js';
import { loft, pair, patch, skin } from './loft.js';
import { armourParts, suitLights, suitParts } from './figure.js';

const WHEEL = .66, AXLE = 1.08;

// Sections of a mudguard that follows its wheel between two angles; 90 is straight up, 180 is backwards.
function guard(z, from, to, width) {
  return loft(Array.from({ length: 7 }, (_, i) => {
    const t = i / 6, angle = (from + (to - from) * t) * Math.PI / 180, slim = .45 + .55 * Math.sin(t * Math.PI);
    return [0, WHEEL + Math.sin(angle) * .75, z - Math.cos(angle) * .75, width * slim, .045 * slim + .01];
  }), .7);
}

const hull = loft([[0, 1.02, .74, .1, .06], [0, .92, .5, .19, .17], [0, .72, .22, .23, .31],
  [0, .7, -.16, .24, .33], [0, .92, -.46, .2, .2], [0, 1.1, -.68, .12, .08]], .7);
const spine = loft([[0, 1.18, .8, .1, .05], [0, 1.1, .4, .15, .1], [0, 1.12, -.1, .17, .13],
  [0, 1.3, -.56, .16, .09], [0, 1.42, -.96, .11, .04]], .8);
const frontGuard = guard(-AXLE, 162, 28, .23), rearGuard = guard(AXLE, 152, 22, .24);
const fork = loft([[.2, .82, -.36, .06, .13], [.29, .76, -.66, .05, .1], [.3, .68, -.98, .05, .075],
  [.29, .66, -1.2, .03, .04]], .7);
const swing = loft([[.29, .62, 1.24, .03, .04], [.29, .62, 1.02, .05, .07], [.26, .6, .7, .05, .1],
  [.18, .6, .34, .06, .14]], .7);

// Open-centred wheel: a fat tyre with a sloped side wall, and a slim inner rim.
function wheel(z) {
  const profile = [[.45, .15], [.47, .19], [.58, .185], [.64, .13], [WHEEL, .05]];
  const outline = [...profile, ...profile.toReversed().map(([radius, x]) => [radius, -x]), profile[0]];
  const tyre = new T.LatheGeometry(outline.map(([radius, x]) => new T.Vector2(radius, x)), 56);
  const rim = ring(.42, .035, 0, WHEEL, z).scale(3, 1, 1);
  return [tyre.rotateZ(Math.PI / 2).translate(0, WHEEL, z), rim];
}

// The wide light band on each side of a wheel, broken into five plates.
function wheelLights(z) {
  const plates = Array.from({ length: 5 }, (_, i) =>
    new T.RingGeometry(.475, .575, 14, 1, i * Math.PI * .4 + .2, Math.PI * .4 - .07));
  const face = (plate, x) => plate.rotateY(Math.sign(x) * Math.PI / 2).translate(x, WHEEL, z);
  return [1, -1].flatMap(x => [...plates.map(plate => face(plate.clone(), x * .197)),
    face(new T.RingGeometry(.4, .425, 48), x * .112)]);
}

const darkParts = () => [...wheel(-AXLE), ...wheel(AXLE), skin(hull, 24, 24), skin(spine, 24, 20),
  skin(frontGuard, 28, 16), skin(rearGuard, 28, 16),
  patch(rearGuard, [[.12, 72, 108], [.3, 62, 118], [.72, 62, 118], [.86, 76, 104]], .022, 12, .15),
  patch(frontGuard, [[.2, 74, 106], [.45, 64, 116], [.8, 70, 110]], .022, 12, .15),
  ...pair(skin(fork)), ...pair(skin(swing)), ...armourParts()];

const lightParts = () => [...wheelLights(-AXLE), ...wheelLights(AXLE), ...suitLights(),
  ...pair(patch(hull, [[.3, -46, -18], [.46, -24, 6], [.56, 4, 34], [.74, 24, 50]], .012, 6)),
  ...pair(patch(spine, [[.12, 16, 26], [.5, 12, 20], [.94, 26, 38]], .01)),
  ...pair(patch(frontGuard, [[.1, 20, 30], [.5, 16, 22], [.92, 24, 35]], .008)),
  ...pair(patch(rearGuard, [[.08, 24, 35], [.5, 16, 22], [.9, 20, 30]], .008)),
  patch(rearGuard, [[.03, 40, 140], [.07, 40, 140]], .01, 8),
  patch(frontGuard, [[.95, 40, 140], [.98, 40, 140]], .01, 8)];

let shapes;

export function makeBike() {
  shapes ||= { dark: join(darkParts()), suit: join(suitParts()), light: join(lightParts()),
    coat: new T.MeshStandardMaterial({ color: 0x0b0f15, metalness: .78, roughness: .2, side: T.DoubleSide }),
    cloth: new T.MeshStandardMaterial({ color: 0x10151c, metalness: .3, roughness: .46 }) };
  const group = new T.Group();
  const glow = new T.MeshBasicMaterial({ side: T.DoubleSide });
  group.add(new T.Mesh(shapes.dark, shapes.coat), new T.Mesh(shapes.suit, shapes.cloth),
    new T.Mesh(shapes.light, glow));
  group.rotation.order = 'YXZ';
  group.userData.glow = glow;
  return group;
}
