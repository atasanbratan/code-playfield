import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

// Joining parts by material keeps a detailed bike at two draw calls.
export function join(parts) {
  const flat = parts.map(part => part.index ? part.toNonIndexed() : part);
  const joined = new T.BufferGeometry();
  for (const name of ['position', 'normal']) {
    const arrays = flat.map(part => part.getAttribute(name).array);
    const data = new Float32Array(arrays.reduce((total, array) => total + array.length, 0));
    let offset = 0;
    for (const array of arrays) {
      data.set(array, offset);
      offset += array.length;
    }
    joined.setAttribute(name, new T.BufferAttribute(data, 3));
  }
  for (const part of [...parts, ...flat]) part.dispose();
  return joined;
}

const vector = point => new T.Vector3(...point);

export function limb(from, to, radius) {
  const a = vector(from), b = vector(to), length = a.distanceTo(b);
  const turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  return new T.CapsuleGeometry(radius, length, 4, 10).applyQuaternion(turn)
    .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

export function tube(points, radius) {
  return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vector)), points.length * 6, radius, 6);
}

// A ring standing upright, facing sideways.
export function ring(radius, thickness, x, y, z) {
  return new T.TorusGeometry(radius, thickness, 12, 40).rotateY(Math.PI / 2).translate(x, y, z);
}
