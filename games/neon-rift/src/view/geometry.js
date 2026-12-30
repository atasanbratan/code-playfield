import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';

const WHITE = new T.Color(1, 1, 1);

// Gives one part its own colour; unpainted parts take the colour of the bike.
export function paint(part, color) {
  part.userData = { color: new T.Color(color) };
  return part;
}

// Joining parts by material keeps a detailed bike at three draw calls. Shared corners stay shared.
export function join(parts, base = WHITE) {
  const joined = new T.BufferGeometry(), index = [], colors = [];
  let corners = 0;
  for (const part of parts) {
    const { count } = part.getAttribute('position'), { r, g, b } = part.userData.color || base;
    for (let i = 0; i < (part.index?.count ?? count); i++) index.push(corners + (part.index?.array[i] ?? i));
    for (let i = 0; i < count; i++) colors.push(r, g, b);
    corners += count;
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
  joined.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  for (const part of parts) part.dispose();
  return joined.setIndex(index);
}
