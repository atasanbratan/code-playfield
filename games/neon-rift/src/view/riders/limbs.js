import { ankle, boot } from './boot.js';

const undersuit = 0x10151c, ceramic = 0x252e39, graphite = 0x161c24, rubber = 0x090c11;

// Follow an octagonal cross-section by fractional edge index. This lets the
// light turn across a bevel without leaving the armour as the limb rotates.
function channel(lights, rows, indices, halfWidth, s, shoulder = false) {
  function point(row, t) {
    t = (8 + (shoulder ? s*t : s>0 ? t : 4-t)) % 8;
    const i = Math.floor(t), f = t-i;
    const a = row[i], b = row[(i+1)%8], back = row[(i+4)%8];
    return a.map((x, k) => x+(b[k]-x)*f+.042*(x-back[k]));
  }
  // Split the strip at a bevel so a diagonal cannot cut through the shell.
  const edges = [-halfWidth, halfWidth].map(d => {
    const line = [];
    for (let i = 0; i < rows.length; i++) {
      const a = indices[i-1], b = indices[i];
      const corner = Math.ceil(Math.min(a, b));
      if (Math.min(a, b) < corner && corner < Math.max(a, b)) {
        const f = (corner-a)/(b-a);
        const first = point(rows[i-1], corner+d), last = point(rows[i], corner+d);
        line.push(first.map((x, k) => x+(last[k]-x)*f));
      }
      line.push(point(rows[i], b+d));
    }
    return line;
  });
  lights.grid(edges);
}

export function limbs(parts, s) {
  const { matte, coat, lights } = parts;
  const side = rows => rows.map(([x, ...p]) => [s*x, ...p]);
  const guard = (profile, mat = ceramic, axis = [1, 0, 0]) => coat.tube(side(profile), mat, 8, axis, true);
  const trace = (rows, indices, width = .158) => channel(lights, rows, indices, width, s);
  const shoulder = [[.241, 1.555, -.267, .139, .099], [.341, 1.53, -.28, .17, .145],
    [.411, 1.452, -.296, .152, .144], [.446, 1.343, -.312, .125, .111]];
  const pauldron = guard(shoulder, ceramic, [0, 0, 1]);
  channel(lights, pauldron, [-2, -1.66, -1.43, -1.38], .14, s, true);
  channel(lights, pauldron, [-2.46, -2.58, -2.83, -2.84], .125, s, true);
  // Shaped upper arm, elbow sleeve and forearm.
  const sleeve = [[.323, 1.49, -.278, .13], [.399, 1.352, -.306, .121], [.454, 1.211, -.32, .11],
      [.482, 1.02, -.362, .085], [.483, .949, -.461, .096], [.447, .89, -.65, .08], [.406, .851, -.851, .056]];
  const arm = matte.tube(side(sleeve), undersuit, 6);
  const outside = arm.slice(1, 4).map((ring, j) => [-1, 0, 1].map(k => {
    const p = ring[(s === 1 ? 6+k : 3-k)%6];
    return [p[0]+s*(k ? -.006 : j === 1 ? .026 : .011), p[1], p[2]];
  }));
  coat.grid(outside, graphite);
  // Wrap the bicep marker towards the chest to keep it visible head on.
  lights.grid([.18, .38].map(f => outside.slice(0, 2).map(row => {
    const [top, front] = row.slice(1);
    return top.map((x, i) => x+(front[i]-x)*f+(i === 0 ? s*.003 : 0));
  })));
  const forearm = guard([[.49, .995, -.356, .078, .086], [.506, .94, -.465, .105, .113],
    [.484, .893, -.599, .098, .103], [.427, .852, -.799, .066, .069]], graphite);
  trace(forearm, [.98, .73, .14, -.11], .154);
  trace(forearm.slice(1), [-.71, -1.18, -1.2], .134);
  matte.tube(side([[.413, .863, -.793, .062], [.4, .857, -.903, .078, .07], [.4, .815, -.952, .067, .038]]), rubber,
    8, [1, 0, 0], true);
  for (let j = 0; j < 4; j++) {
    const x = .352+j*.032;
    matte.tube(side([[x, .863, -.921, .018], [x, .83, -.964, .019], [x, .78, -.932, .017]]), ceramic, 5,
      [1, 0, 0], 'end');
  }

  const thigh = [[.142, 1.126, .57, .127, .114], [.211, 1.099, .422, .159, .174], [.311, .963, .197, .155, .168],
      [.372, .835, -.046, .119, .127], [.395, .749, -.131, .115, .104]];
  const shin = [[.395, .749, -.131, .106], [.399, .684, -.044, .099], [.403, .667, .127, .103, .11],
      [.409, .643, .335, .076, .088], [...ankle, .065, .07]];
  matte.tube(side([...thigh, ...shin.slice(1)]), undersuit, 6);
  const hip = guard([[.289, 1.092, .439, .074, .102], [.353, 1.038, .331, .085, .145], [.412, .938, .169, .083, .153],
      [.442, .865, .036, .067, .111], [.45, .819, -.058, .05, .085]], graphite);
  trace(hip, [.35, .21, -.32, -.48, -.53], .161);
  trace(hip.slice(0, 4), [1.32, 1.18, 1.11, 1.15], .1);
  const knee = guard([[.412, .849, -.072, .079, .087], [.422, .789, -.151, .105, .089],
    [.426, .716, -.16, .104, .09], [.412, .649, -.061, .083, .063]]);
  trace(knee.slice(1), [-.66, -.24, -.5], .197);
  trace(knee.slice(0, 3), [-1.55, -1.68, -1.56], .135);
  const greave = guard([[.413, .672, -.052, .096, .101], [.42, .659, .102, .105, .122],
    [.424, .654, .238, .097, .119],
      [.42, .643, .351, .084, .102], [.415, .632, .48, .074, .085]], graphite);
  trace(greave, [-.67, -.62, -.08, -.08, -.39], .155);
  trace(greave.slice(1), [1.1, .89, .89, .76], .127);
  const [cx, cy, cz] = knee[1][s === 1 ? 0:4];
  lights.face(side([[Math.abs(cx)+.002, cy+.012, cz], [Math.abs(cx)+.002, cy, cz+.014],
    [Math.abs(cx)+.002, cy-.013, cz], [Math.abs(cx)+.002, cy, cz-.014]]));
  boot(parts, s, true);
}
