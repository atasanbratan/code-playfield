// Enemy light always differs from the sector light, so hostile walls never blend in.
// Each sector has its own outline, obstacles, rivals and light. Boxes are [x, z, width, depth, height].
const mirror = boxes => boxes.flatMap(([x, z, w, d, h]) => [[x, z, w, d, h], [-x, -z, w, d, h]]);

// Every sector also has these four cells, close to both starting lines.
export const SHARED_CELLS = [[30, 64], [-30, 64], [30, -64], [-30, -64]];

export const SECTORS = [
  {
    name: 'FIRST LIGHT', note: 'Open glass. Two rivals.',
    sides: 4, apothem: 112, rivals: 2, boxes: [],
    cells: [[0, 0], [60, 0], [-60, 0], [0, 48], [0, -48]],
    you: 0x37d9ff, enemy: 0xff6a1a, accent: 0x5fd2ff, horizon: 0x18597f, sky: 0x06121e
  },
  {
    name: 'GLASS CANYON', note: 'Towers break the lines of sight.',
    sides: 6, apothem: 118, rivals: 3,
    boxes: mirror([[42, 30, 14, 14, 30], [42, -30, 14, 14, 44]]),
    cells: [[0, 0], [78, 0], [-78, 0], [0, 40], [0, -40]],
    you: 0x4dffd2, enemy: 0xff3b5c, accent: 0x46e6c8, horizon: 0x0c625d, sky: 0x04161a
  },
  {
    name: 'EMBER COURT', note: 'Long walls. Tight gates.',
    sides: 8, apothem: 122, rivals: 3,
    boxes: mirror([[52, 0, 52, 5, 9], [0, 34, 5, 34, 9]]),
    cells: [[0, 0], [70, 42], [-70, -42], [70, -42], [-70, 42]],
    you: 0x5fe3ff, enemy: 0xff2352, accent: 0xffab52, horizon: 0x6e3410, sky: 0x110805
  },
  {
    name: 'ZERO HALO', note: 'A ring with a dark heart.',
    sides: 32, apothem: 124, rivals: 4,
    boxes: mirror([[0, 0, 34, 34, 70], [66, 0, 8, 26, 14]]).slice(1),
    cells: [[0, 52], [0, -52], [44, 44], [-44, -44], [44, -44], [-44, 44]],
    you: 0x8ff0ff, enemy: 0xffa51f, accent: 0xa58cff, horizon: 0x3d2c85, sky: 0x0a0718
  },
  {
    name: 'BLACK SUN', note: 'Five hunters. No mercy.',
    sides: 4, apothem: 126, rivals: 5,
    boxes: mirror([[62, 62, 12, 12, 40], [62, -62, 12, 12, 40], [32, 0, 9, 9, 26], [92, 0, 9, 9, 26]]),
    cells: [[0, 0], [62, 0], [-62, 0], [0, 44], [0, -44], [100, 100], [-100, -100]],
    you: 0x37d9ff, enemy: 0xff1f3d, accent: 0xc3d2e2, horizon: 0x3a4552, sky: 0x06080b
  }
];

// The four edges of every box, stored as solid wall segments.
export function boxWalls(boxes) {
  return boxes.flatMap(([x, z, w, d]) => {
    const l = x - w / 2, r = x + w / 2, t = z - d / 2, b = z + d / 2;
    return [[l, t, r, t], [r, t, r, b], [r, b, l, b], [l, b, l, t]];
  });
}
