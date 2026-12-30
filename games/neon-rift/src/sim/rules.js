// World units: a bike is about three units long. Speeds are units per second.
export const STEP = 1 / 60;
export const SPEED = { cruise: 40, boost: 66, brake: 25 };
export const GRIP = 86;
export const NOSE = 1.7;
export const TAIL = 1.5;
export const POINT_GAP = 1.5;
export const RIBBON_HEIGHT = 2;
export const RIBBON = { start: 170, growth: 5, max: 440 };
export const LEAP = { cost: 30, lift: 15, gravity: 34, clear: 1.1 };
export const ENERGY = { max: 100, start: 55, regen: 4, grind: 34, boost: 30, scrape: 20, cell: 40, win: 40 };
export const GRIND_RANGE = 5;
export const COLLAPSE = { after: 55, rate: 2.2, smallest: 14 };
export const CELL = { radius: 4.8, respawn: 7 };
export const TARGET_WINS = 3;
export const NAMES = ['YOU', 'VEX', 'ION', 'NYX', 'KOR', 'SOL'];

// Rivals ride the same physics as the player; only judgement, sight and pace differ.
export const MODE = {
  rookie: { pace: .84, think: 22, sight: 26, noise: 1.3, hunt: .3, boost: .1, leap: .15, power: .15 },
  pro: { pace: .96, think: 12, sight: 46, noise: .45, hunt: .7, boost: .35, leap: .55, power: .18 },
  elite: { pace: 1.03, think: 5, sight: 80, noise: .06, hunt: .9, boost: .7, leap: .95, power: .35 }
};

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const angleBetween = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
// Heading zero faces -z; a positive turn is to the right.
export const forward = heading => [Math.sin(heading), -Math.cos(heading)];
