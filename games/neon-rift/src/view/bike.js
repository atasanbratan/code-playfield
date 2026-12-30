import * as T from '../../../../shared/vendor/three-0.188.0/three.module.js';
import { BIKES } from '../garage.js';
import { join, paint } from './geometry.js';
import { armourParts, suitLights, suitParts } from './figure.js';
import { dart } from './bikes/dart.js';
import { orca } from './bikes/orca.js';
import { lance } from './bikes/lance.js';
import { anvil } from './bikes/anvil.js';

const DESIGNS = { DART: dart, ORCA: orca, LANCE: lance, ANVIL: anvil };
const ARMOUR = 0x0b0f15;
const built = new Map();
let suit;

// Each design is built once, the first time somebody rides it, together with the rider's armour and lights.
function build(name) {
  if (!built.has(name)) {
    const { color, metalness, roughness, body, lights } = DESIGNS[name];
    const armour = armourParts().map(part => paint(part, ARMOUR));
    built.set(name, { dark: join([...body(), ...armour], new T.Color(color)),
      light: join([...lights(), ...suitLights()]),
      coat: new T.MeshStandardMaterial({ vertexColors: true, metalness, roughness, side: T.DoubleSide }) });
  }
  return built.get(name);
}

export function makeBike() {
  suit ||= { shape: join(suitParts()),
    cloth: new T.MeshStandardMaterial({ color: 0x10151c, metalness: .3, roughness: .46 }) };
  const group = new T.Group();
  const glow = new T.MeshBasicMaterial({ side: T.DoubleSide });
  group.add(new T.Mesh(), new T.Mesh(suit.shape, suit.cloth), new T.Mesh(undefined, glow));
  group.rotation.order = 'YXZ';
  group.userData.glow = glow;
  return group;
}

export function dressBike(group, index) {
  const { dark, light, coat } = build(BIKES[index].name), [body, , lamps] = group.children;
  body.geometry = dark;
  body.material = coat;
  lamps.geometry = light;
}
