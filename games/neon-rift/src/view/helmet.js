import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { curve, rise, sheet, steps } from './loft.js';

// Level slices from the neck opening (0) to the crown (10): height, reach to the front, to the back, half width.
const slice = curve([[0, -.2, .15, .1, .1], [1, -.172, .212, .136, .126], [2, -.12, .246, .172, .15],
  [3, -.06, .252, .2, .167], [4, 0, .243, .222, .176], [5, .06, .222, .234, .176], [6, .115, .186, .226, .163],
  [7, .162, .138, .196, .137], [8, .198, .084, .148, .1], [9, .22, .03, .09, .054], [10, .226, -.03, .03, .001]]);

// Turn is measured from the front: 90 is the side, 180 the back, and the left side is negative.
function shell(level, turn, lift = 0) {
  const [height, front, back, width] = slice(level), angle = turn * Math.PI / 180;
  const ahead = Math.cos(angle), z = -ahead * ((ahead > 0 ? front : back) + lift);
  const low = Math.min(1, Math.max(0, -height / .2));
  return new T.Vector3(Math.sin(angle) * (width + lift), height + z * low * low * .34, z);
}

// A panel between two edge curves of [turn, level]. Its rim sinks into the shell, so it looks solid.
function panel(low, high, from, to, lift, rim = .1, rows = 14, columns = 64) {
  const bottom = curve(low), top = curve(high);
  return sheet(steps(rows, v => steps(columns, h => {
    const turn = from + (to - from) * h, side = Math.abs(turn), a = bottom(side)[0], b = top(side)[0];
    return shell(a + (b - a) * v, turn, -.004 + (lift + .004) * rise(v, rim) * rise(h, rim));
  })));
}

// A thin light line that narrows to a point at both ends.
function line(path, from, to, width, lift) {
  const middle = curve(path);
  return sheet(steps(2, v => steps(48, h => {
    const turn = from + (to - from) * h, side = turn > 180 ? 360 - turn : Math.abs(turn);
    const taper = Math.min(1, Math.sin(h * Math.PI) * 3);
    return shell(middle(side)[0] + (v - .5) * width * taper, turn, lift);
  })));
}

const both = make => [make(1), make(-1)];
const place = part => part.rotateX(.04).scale(1.1, 1.1, 1.1).translate(0, 1.77, -.63);
const visorLow = [[0, 2.35], [25, 2.65], [60, 3.4], [106, 4.85]];
const visorHigh = [[0, 6.35], [40, 6.25], [75, 5.8], [106, 4.95]];
const shift = (points, by) => points.map(([turn, level]) => [turn, level + by]);

export const helmetShell = () => [
  sheet(steps(44, t => steps(64, h => shell(t * 10, h * 360)))),
  // Jaw guard, brow and the tail that cuts the wind.
  panel([[0, .3], [50, .35], [100, 1.7]], shift(visorLow, -.08), -98, 98, .013),
  panel(shift(visorHigh, .06), [[0, 8], [60, 7.7], [106, 6.4]], -104, 104, .011),
  ...both(side => panel([[112, 4.9], [150, 4.6], [180, 4.5]], [[112, 6], [150, 6.7], [180, 7]], 116 * side,
    180 * side, .017))
].map(place);

export const helmetGlass = () => [
  panel(visorLow, visorHigh, -105, 105, .007, .04, 22, 80),
  panel([[0, .75], [30, 1]], [[0, 1.6], [30, 1.35]], -26, 26, .019, .2),
  ...both(side => panel([[36, 1], [74, 2.05]], [[36, 1.45], [74, 2.6]], 38 * side, 72 * side, .017, .2))
].map(place);

export const helmetLights = () => [
  ...both(side => line([...shift(visorLow, -.06), [135, 5], [172, 4.1]], 6 * side, 170 * side, .13, .016)),
  line([[108, 6.3], [150, 7.1], [180, 7.7]], 110, 250, .14, .012),
  ...both(side => line([[8, .55], [50, .75], [92, 1.75]], 10 * side, 90 * side, .1, .015))
].map(place);
