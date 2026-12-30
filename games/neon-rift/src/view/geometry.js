import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

// Joining parts by material keeps a detailed bike at three draw calls. Shared corners stay shared.
export function join(parts) {
  const joined = new T.BufferGeometry(), index = [];
  let corners = 0;
  for (const part of parts) {
    for (const corner of part.index.array) index.push(corner + corners);
    corners += part.getAttribute('position').count;
  }
  for (const name of ['position', 'normal']) {
    const data = new Float32Array(corners * 3);
    let offset = 0;
    for (const part of parts) {
      data.set(part.getAttribute(name).array, offset);
      offset += part.getAttribute(name).array.length;
    }
    joined.setAttribute(name, new T.BufferAttribute(data, 3));
  }
  for (const part of parts) part.dispose();
  return joined.setIndex(index);
}

// A ring standing upright, facing sideways.
export function ring(radius, thickness, x, y, z) {
  return new T.TorusGeometry(radius, thickness, 12, 40).rotateY(Math.PI / 2).translate(x, y, z);
}
