const angles = [
  [0, 0], [-0.22, 0.11], [0.25, -0.06], [-0.29, -0.05],
  [0.17, 0.16], [0.01, -0.17], [0.33, 0.05], [-0.32, 0.16],
  [0.13, -0.12], [-0.16, 0.03], [0.28, 0.13], [-0.28, -0.12],
  [0.03, 0.18], [0.21, 0], [-0.1, -0.07], [0, 0],
];

export function makeAsteroid(id, wave) {
  const [horizontal, vertical] = angles[id % angles.length];
  const z = 15;
  const durability = id % 3 === 2 ? 3 : 2;
  return {
    id,
    x: Math.tan(horizontal) * z * 0.68,
    y: Math.tan(vertical) * z * 0.7,
    z,
    radius: 0.94 + (id % 3) * 0.15,
    speed: 2.4 + wave * 0.24,
    spin: id * 1.7,
    durability,
    maxDurability: durability,
    hitAt: -100,
    fragments: id % 5,
  };
}

export function moveAsteroids(asteroids, seconds) {
  for (const asteroid of asteroids) {
    asteroid.z -= asteroid.speed * seconds;
    asteroid.spin += seconds * (0.58 + asteroid.id % 4 * 0.11);
  }
}
