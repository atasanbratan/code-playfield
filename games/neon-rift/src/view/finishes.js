import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { PAINT, Surface } from './surface.js';

// Corners are stored as whole numbers up to this distance, which keeps a rider near 50 KB. The mesh scales them back.
const RANGE = 2.125;
const finish = (metalness, roughness) => new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness,
  side: T.DoubleSide, color: new T.Color().setScalar(PAINT) });
const FINISH = { matte: finish(.12, .56), coat: finish(.62, .252), glass: finish(.24, .105) };

function pack(surface) {
  const geometry = new T.BufferGeometry();
  const store = (name, data, Type, top) => geometry.setAttribute(name,
    new T.BufferAttribute(new Type(Array.from(data, x => Math.round(x * top))), 3, true));
  geometry.setIndex(surface.indices);
  store('position', surface.positions, Int16Array, 32767 / RANGE);
  geometry.computeVertexNormals();
  store('normal', geometry.attributes.normal.array, Int8Array, 127);
  store('color', surface.colors, Uint8Array, 1);
  return geometry;
}

// Draws a model into four finishes and returns a mesh for each one it used. Lights have no material of their own.
export function model(...draws) {
  const parts = { matte: new Surface(), coat: new Surface(), glass: new Surface(), lights: new Surface() };
  for (const draw of draws) draw(parts);
  return Object.entries(parts).filter(([, part]) => part.indices.length).map(([name, part]) => {
    const mesh = new T.Mesh(pack(part), FINISH[name] || null);
    mesh.scale.setScalar(RANGE);
    return mesh;
  });
}
