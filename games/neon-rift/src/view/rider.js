import { model } from './finishes.js';
import { original } from './riders/original.js';
import { pulse } from './riders/pulse.js';
import { b2 } from './helmets/b2.js';
import { classic } from './helmets/classic.js';
import { panoramic } from './helmets/panoramic.js';

const SUITS = { PULSE: pulse, ORIGINAL: original };
const HELMETS = { B2: b2, PANORAMIC: panoramic, CLASSIC: classic };
const TILT = 8 * Math.PI / 180, NECK = { y: 1.68, z: -.675 };
const built = new Map();

// Helmets are drawn level, so the head is bowed about the neck before the suit is added.
function bow(parts) {
  const c = Math.cos(TILT), s = Math.sin(TILT);
  for (const { positions } of Object.values(parts)) {
    for (let i = 0; i < positions.length; i += 3) {
      const y = positions[i + 1] - NECK.y, z = positions[i + 2] - NECK.z;
      positions[i + 1] = NECK.y + c * y + s * z;
      positions[i + 2] = NECK.z - s * y + c * z;
    }
  }
}

// Each pair of suit and helmet is built once, the first time somebody wears it.
export function riderModel(suit, helmet) {
  const key = suit + helmet;
  if (!built.has(key)) built.set(key, model(HELMETS[helmet], bow, SUITS[suit]));
  return built.get(key);
}
