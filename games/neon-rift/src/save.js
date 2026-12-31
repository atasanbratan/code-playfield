import { GARAGE } from './garage.js';
import { MODE } from './sim/rules.js';
import { SECTORS } from './sim/sectors.js';

const KEY = 'neon-rift-save';
const RANKS = ['B', 'A', 'S'];
const last = SECTORS.length - 1;
const STEERING = ['tilt', 'slide'];
const whole = (value, high) => Number.isInteger(value) && value >= 0 && value <= high;

// Stored data may be old or edited by hand, so every field is checked.
export function cleanSave(raw) {
  const unlocked = whole(raw?.unlocked, last) ? raw.unlocked : 0;
  const medals = {};
  for (const [key, rank] of Object.entries(raw?.medals || {})) {
    if (RANKS.includes(rank)) medals[key] = rank;
  }
  const picked = kind => whole(raw?.[kind], GARAGE[kind].length - 1) ? raw[kind] : 0;
  const level = (value, normal) => whole(value, 100) ? value : normal;
  return {
    unlocked, medals,
    sector: whole(raw?.sector, unlocked) ? raw.sector : 0,
    mode: Object.hasOwn(MODE, raw?.mode) ? raw.mode : 'rookie',
    bike: picked('bike'), suit: picked('suit'), helmet: picked('helmet'),
    volume: level(raw?.volume, 100), strength: level(raw?.strength, 50),
    steer: STEERING.includes(raw?.steer) ? raw.steer : 'tilt'
  };
}

export class Save {
  constructor(storage) {
    this.storage = storage;
    let raw = null;
    try { raw = JSON.parse(storage.getItem(KEY)); }
    catch { /* Private browsing or broken data starts a fresh save. */ }
    this.data = cleanSave(raw);
  }

  set(changes) {
    this.data = cleanSave({ ...this.data, ...changes });
    try { this.storage.setItem(KEY, JSON.stringify(this.data)); }
    catch { /* Progress still lasts for this visit. */ }
  }

  medal(sector) {
    return this.data.medals[this.data.mode + sector] || '';
  }

  // Rank depends on rounds lost: none is S, one is A, two is B.
  win(sector, lost) {
    const rank = RANKS[2 - lost], old = this.medal(sector), key = this.data.mode + sector;
    const best = RANKS.indexOf(rank) > RANKS.indexOf(old) ? rank : old;
    this.set({ unlocked: Math.min(last, Math.max(this.data.unlocked, sector + 1)),
      medals: { ...this.data.medals, [key]: best } });
    return rank;
  }
}
