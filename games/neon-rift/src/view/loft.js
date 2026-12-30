import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

const ACROSS = new T.Vector3(1, 0, 0);

// A rounded body swept through sections of [x, y, z, half width, half height].
// The result gives the point at u (0 to 1 along) and an angle: 0 is right, 90 is up, 180 is left.
// A lower box value than 1 makes the outline squarer.
export function loft(sections, box = 1) {
  const curve = pick => new T.CatmullRomCurve3(sections.map(pick), false, 'catmullrom', .5);
  const spine = curve(([x, y, z]) => new T.Vector3(x, y, z));
  const sizes = curve(section => new T.Vector3(section[3], section[4], 0));
  const bend = value => Math.sign(value) * Math.abs(value) ** box;
  return (u, degrees, lift = 0) => {
    const middle = spine.getPoint(u), size = sizes.getPoint(u), along = spine.getTangent(u);
    const side = ACROSS.clone().addScaledVector(along, -along.x).normalize();
    const up = side.clone().cross(along), angle = degrees * Math.PI / 180;
    return middle.addScaledVector(side, (size.x + lift) * bend(Math.cos(angle)))
      .addScaledVector(up, (size.y + lift) * bend(Math.sin(angle)));
  };
}

// Builds a smooth sheet from rows of points that all have the same length.
export function sheet(rows) {
  const width = rows[0].length, index = [];
  for (let i = 1; i < rows.length; i++) {
    for (let j = 1; j < width; j++) {
      const a = (i - 1) * width + j - 1, b = i * width + j - 1;
      index.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new T.BufferGeometry().setFromPoints(rows.flat()).setIndex(index);
  geometry.computeVertexNormals();
  closeSeam(geometry.getAttribute('normal'), rows);
  return geometry;
}

// Where a sheet meets itself, both edges get the same normal so no line shows.
function closeSeam(normals, rows) {
  const width = rows[0].length, a = new T.Vector3(), b = new T.Vector3();
  rows.forEach((row, i) => {
    if (row[0].distanceTo(row[width - 1]) > 1e-5) return;
    const first = i * width, last = first + width - 1;
    a.fromBufferAttribute(normals, first).add(b.fromBufferAttribute(normals, last)).normalize();
    for (const k of [first, last]) normals.setXYZ(k, a.x, a.y, a.z);
  });
}

export const steps = (count, make) => Array.from({ length: count + 1 }, (_, i) => make(i / count));

// The whole closed body.
export function skin(body, rows = 18, columns = 18) {
  const middle = u => body(u, 0).add(body(u, 180)).multiplyScalar(.5);
  const cap = u => steps(columns, () => middle(u));
  return sheet([cap(0), ...steps(rows, u => steps(columns, a => body(u, a * 360))), cap(1)]);
}

// A smooth curve through points of [position, ...values].
export function curve(points) {
  const sampler = new T.CubicInterpolant(points.map(([at]) => at), points.flatMap(([, ...values]) => values),
    points[0].length - 1);
  return at => sampler.evaluate(at);
}

// How far a panel stands out, from 0 at its edge to 1 inside, so its rim sinks in and it looks solid.
export const rise = (t, rim) => Math.sin(Math.min(1, Math.min(t, 1 - t) / rim) * Math.PI / 2);

// A strip or plate lying on a body, through rows of [u, from angle, to angle].
export function patch(body, path, lift = .008, columns = 4, rim = 0) {
  const outline = curve(path.map((row, i) => [i, ...row])), rows = (path.length - 1) * 8;
  return sheet(steps(rows, t => {
    const [u, from, to] = outline(t * (path.length - 1));
    return steps(columns, c => body(u, from + (to - from) * c,
      rim ? -.004 + (lift + .004) * rise(t, rim) * rise(c, rim) : lift));
  }));
}

// The same part on the left side; mirroring also turns the faces round.
export function mirrored(part) {
  const copy = part.clone().scale(-1, 1, 1), { array } = copy.index;
  for (let i = 0; i < array.length; i += 3) [array[i], array[i + 1]] = [array[i + 1], array[i]];
  return copy;
}

export const pair = part => [part, mirrored(part)];
