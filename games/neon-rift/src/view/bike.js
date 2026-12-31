import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { GARAGE } from '../garage.js';
import { join } from './geometry.js';
import { model } from './finishes.js';
import { controls } from './parts.js';
import { riderModel } from './rider.js';
import { dart } from './bikes/dart.js';
import { orca } from './bikes/orca.js';
import { lance } from './bikes/lance.js';
import { anvil } from './bikes/anvil.js';
import { nova } from './bikes/nova.js';

const DESIGNS = { DART: dart, ORCA: orca, LANCE: lance, ANVIL: anvil };
const built = new Map();

// Each design is built once, the first time somebody rides it. Riders were drawn on NOVA; the others move the seat.
function bikeModel(name) {
  if (!built.has(name)) {
    if (name === 'NOVA') built.set(name, { seat: [0, 0], meshes: model(nova) });
    else {
      const { color, metalness, roughness, seat, body, lights } = DESIGNS[name];
      const coat = new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness, side: T.DoubleSide });
      built.set(name, { seat, meshes: [
        new T.Mesh(join([...body(), ...controls(seat)], new T.Color(color)), coat),
        new T.Mesh(join(lights()), null)] });
    }
  }
  return built.get(name);
}

export function makeBike() {
  const group = new T.Group();
  group.rotation.order = 'YXZ';
  group.userData.glow = new T.MeshBasicMaterial({ side: T.DoubleSide });
  // Only the look is swapped when somebody picks another bike; the shield is attached beside it and must stay.
  group.userData.look = new T.Group();
  group.add(group.userData.look);
  return group;
}

// Shapes are shared by everyone who picked them; only the glow belongs to one rider.
export function dressBike({ userData: { glow, look: model } }, look) {
  const pick = kind => GARAGE[kind][look[kind]].name, { seat, meshes } = bikeModel(pick('bike'));
  const rider = riderModel(pick('suit'), pick('helmet'));
  model.clear();
  for (const { geometry, material, scale } of [...meshes, ...rider]) {
    const mesh = new T.Mesh(geometry, material || glow);
    mesh.scale.copy(scale);
    if (model.children.length >= meshes.length) mesh.position.set(0, ...seat);
    model.add(mesh);
  }
}
