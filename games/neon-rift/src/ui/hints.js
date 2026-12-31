const HINTS = ['Floor cells give you powers. Use them!',
  'Ride close to light walls to charge', 'Leap over a wall when you are trapped',
  'Brake to turn tighter', 'Boost, then cut across their path'];

// One short tip per round. Tilt steering is explained first because nothing on screen shows it.
export function hint(round) {
  if (round === 1 && document.body.dataset.steer === 'tilt') return 'Turn your phone like a wheel to steer';
  return HINTS[(round - 1) % HINTS.length];
}
