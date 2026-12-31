import { both, circle } from '../surface.js';

const shell = 0x191f29, trim = 0x4a5565, seal = 0x080b11, lens = 0x09101e;
const arc = (start, end, fn) => Array.from({ length: end-start+1 }, (_, i) => fn(i+start));

// Sections run around the head from the chin towards the nape.
// Lower and upper edges of the opening are shared by visor, gasket and shell.
export function classic({ coat, matte, glass, lights }) {
  const point = ([width, front, rear, low, side, back], i) => {
    const a = i * Math.PI / 12, c = Math.cos(a);
    const y = c > 0 ? side + (low-side)*c : side + (side-back)*c;
    return [width*Math.sin(a), y, -.69 - c*(c > 0 ? front : rear)];
  };
  const row = p => arc(0, 23, i => point(p, i));
  const base = [.193, .325, .205, 1.451, 1.508, 1.603];
  const edge = [.211, .349, .243, 1.543, 1.674, 1.695];
  const sill = [.209, .336, .247, 1.567, 1.696, 1.71];
  const brow = [.209, .3, .248, 1.79, 1.846, 1.826];
  const lip = [.218, .317, .265, 1.801, 1.854, 1.833];
  const underside = row([.13, .23, .155, 1.435, 1.462, 1.565]);
  matte.grid([underside, row(base)], seal, true);
  matte.face(underside, seal);
  coat.grid([base, [.213, .356, .226, 1.479, 1.525, 1.62], edge].map(row), shell, true);
  matte.grid([edge, sill].map(row), seal, true);

  const opening = [sill, [.219, .347, .257, 1.619, 1.728, 1.74],
    [.222, .341, .26, 1.695, 1.764, 1.765], [.218, .324, .257, 1.75, 1.795, 1.79], brow];
  glass.grid(opening.map(p => arc(-5, 5, i => point(p, i))), lens);
  coat.grid(opening.map(p => arc(5, 19, i => point(p, i))), shell);
  matte.grid([brow, lip].map(row), seal, true);
  const dome = [lip, [.208, .29, .267, 1.844, 1.888, 1.862], [.185, .236, .24, 1.907, 1.914, 1.9],
    [.144, .166, .19, 1.951, 1.956, 1.944], [.085, .091, .115, 1.979, 1.98, 1.977],
  ].map(row);
  coat.grid(dome, shell, true);
  coat.pole([0, 1.99, -.68], 24, shell);

  // A narrow luminous inlay follows the compound curve of the cheek.
  const stripe = [.215, .353, .247, 1.535, 1.663, 1.69];
  lights.grid([0, .009].map(d => arc(-5, 5, i => {
    const [x, y, z] = point(stripe, i);
    return [x, y-d, z];
  })));
  lights.grid([1.747, 1.758].map(y => arc(7, 17, i => point([.226, 0, .264, y, y, y+.028], i))));
  // Raised spoiler and chin trim.
  const wing = [[[0, 1.954, -.512], [0, 1.944, -.382], [0, 1.903, -.41]],
    [[.12, 1.926, -.554], [.151, 1.909, -.421], [.149, 1.868, -.461]],
    [[.186, 1.89, -.638], [.207, 1.863, -.563], [.201, 1.837, -.579]]];
  const mirror = wing.slice(1).reverse().map(r => r.map(([x, y, z]) => [-x, y, z]));
  coat.grid([...mirror, ...wing], shell);
  for (const end of [mirror[0], wing.at(-1)]) coat.face(end, shell);
  coat.grid([0, 1].map(k => arc(-2, 2, i => point([.216, .36, .225, 1.482+k*.026, 1.552+k*.041, 0], i))), trim);
  both(s => {
    const loop = (x, r) => circle(16, a => [s*x, 1.741+r*Math.sin(a), -.687+r*Math.cos(a)]);
    coat.grid([loop(.202, .067), loop(.232, .054)], trim, true);
    matte.face(loop(.232, .054), seal);
    lights.grid([loop(.233, .04), loop(.233, .047)], undefined, true);
    coat.grid([[[.19, 1.593, -.856], [.231, 1.694, -.682], [.178, 1.68, -.536]],
      [[.192, 1.558, -.86], [.238, 1.618, -.682], [.18, 1.636, -.534]],
      [[.181, 1.491, -.867], [.215, 1.544, -.686], [.15, 1.594, -.544]]]
      .map(r => r.map(([x, y, z]) => [s*x, y, z])), trim);
    for (const z of [-.723, -.7, -.677]) {
      matte.face([[s*.236, 1.595, z], [s*.237, 1.595, z+.011], [s*.241, 1.633, z+.025], [s*.24, 1.633, z+.014]],
        seal);
    }
  });
}
