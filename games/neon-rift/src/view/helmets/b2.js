import { both } from '../surface.js';
import { sidePanels } from './b2-side.js';

const carbon = 0x12161e, steel = 0x333c49, inset = 0x080b10;
const mirror = points => points.slice().reverse().map(([x, y, z]) => [-x, y, z]);
const front = half => [...mirror(half.slice(1)), ...half];
const loop = half => [...half, ...mirror(half.slice(1, -1))];

// Half sections from centreline to temple. The lower seam climbs towards the
// hinge. The crease over the eyes is shared by two separate optical surfaces.
const chin = [[0, 1.536, -.963], [.055, 1.541, -.954], [.104, 1.561, -.927],
  [.144, 1.601, -.867], [.174, 1.644, -.81], [.192, 1.684, -.753]];
const brow = [[0, 1.786, -1.043], [.063, 1.786, -1.032], [.119, 1.786, -1.002],
  [.162, 1.786, -.956], [.191, 1.786, -.899], [.204, 1.786, -.845]];
const roof = [[0, 1.931, -.906], [.055, 1.928, -.898], [.104, 1.919, -.876],
  [.142, 1.906, -.845], [.174, 1.89, -.805], [.197, 1.875, -.761]];
const back = [
  [[.202, 1.715, -.665], [.197, 1.723, -.578], [.158, 1.731, -.483], [.091, 1.733, -.431], [0, 1.735, -.414]],
  [[.218, 1.812, -.696], [.21, 1.818, -.568], [.167, 1.823, -.461], [.096, 1.825, -.413], [0, 1.827, -.397]],
  [[.202, 1.903, -.667], [.19, 1.891, -.551], [.157, 1.889, -.449], [.088, 1.895, -.377], [0, 1.898, -.35]]
];

export function b2({ coat, glass, matte, lights }) {
  const at = (a, b, t, bulge) => a.map(([x, y, z], i) => {
    const [u, v, w] = b[i];
    return [x+(u-x)*t, y+(v-y)*t, z+(w-z)*t-bulge*(1-i/5)];
  });
  glass.grid([chin, at(chin, brow, .29, -.003), at(chin, brow, .72, .009), brow].map(front), 0x0e1219);
  glass.grid([brow, at(brow, roof, .5, .019), roof].map(front), 0x1d2737);
  both(s => coat.grid([chin, brow, roof].map((row, i) => [row[5], ...back[i]].map(([x, y, z]) => [s*x, y, z])),
    carbon));
  const dome = [
    [...roof, ...back[2]],
    [[0, 1.964, -.851], [.052, 1.96, -.842], [.095, 1.951, -.829], [.131, 1.94, -.801],
      [.16, 1.932, -.76], [.177, 1.931, -.709], [.18, 1.934, -.642], [.17, 1.928, -.548],
      [.137, 1.919, -.456], [.077, 1.917, -.399], [0, 1.918, -.386]],
    [[0, 1.993, -.777], [.04, 1.99, -.774], [.073, 1.986, -.759], [.101, 1.98, -.737],
      [.125, 1.974, -.708], [.136, 1.972, -.658], [.135, 1.966, -.604], [.119, 1.961, -.543],
      [.095, 1.954, -.498], [.052, 1.947, -.464], [0, 1.945, -.451]]
  ];
  const crown = [0, 2.009, -.672];
  dome.push(dome[2].map(([x, y, z]) => [x*.54, 2.008+(y-2.008)*.29, (z-.672)*.5]));
  const slots = [[2, 5], [6, 8]];
  coat.grid(dome.map(loop), steel, true, (row, j) => {
    const k = Math.min(j, 19-j);
    return row === 1 && slots.some(([a, b]) => k >= a && k<b);
  });
  coat.pole(crown, 20, steel);

  const jaw = [...chin, ...back[0]];
  const ridge = jaw.map(([x, y, z], i) => [x*1.045, y-(i<6?.025:.046), z-.007]);
  const base = [[0, 1.449, -.906], [.047, 1.451, -.9], [.086, 1.456, -.872],
    [.122, 1.469, -.813], [.149, 1.483, -.743], [.163, 1.506, -.682],
    [.17, 1.558, -.611], [.161, 1.59, -.548], [.126, 1.615, -.491], [.071, 1.632, -.462], [0, 1.64, -.457]];
  const bevel = ridge.map(([x, y, z], i) => [x*1.01, y-.018, z+(i<4?.002:0)]);
  coat.grid([loop(jaw), loop(ridge)], carbon, true);
  coat.grid([loop(ridge), loop(bevel), loop(base)], steel, true);
  matte.face(loop(base), inset);
  const seam = d => front(chin.map(([x, y, z]) => [x*(1.012+d*1.8), y-d, z-.002-d*.28]));
  lights.grid([seam(.006), seam(.012)]);
  both(s => {
    // The vents replace the skipped quads. Sloped walls join the opening to a dark floor.
    for (const [a, b] of slots) {
      const rim = dome.slice(1, 3).map(row => row.slice(a, b+1).map(([x, y, z]) => [s*x, y, z]));
      const centerZ = (rim[0][0][2]+rim[1].at(-1)[2])*.5;
      const bed = rim.map(row => row.map(([x, y, z]) => [x*.94, y-.011, z*.9+centerZ*.1]));
      const outline = rows => [...rows[0], ...rows[1].toReversed()];
      coat.grid([outline(rim), outline(bed)], carbon, true);
      coat.grid(bed, 0x181d27);
    }
    sidePanels({coat, matte, lights}, s);
  });
}
