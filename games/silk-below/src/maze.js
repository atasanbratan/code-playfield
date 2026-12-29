export const WIDTH = 19;
export const HEIGHT = 15;
export const TILE = 16;
export const START = { x: 1, y: 1 };
export const EXIT = { x: WIDTH - 2, y: HEIGHT - 2 };
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const key = (x, y) => y * WIDTH + x;

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function open(grid, x, y) {
  return x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT && !grid[key(x, y)];
}

export function path(grid, from, to) {
  const queue = [from];
  const seen = new Map([[key(from.x, from.y), null]]);
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    if (current.x === to.x && current.y === to.y) {
      const route = [];
      let node = current;
      while (node) {
        route.unshift(node);
        node = seen.get(key(node.x, node.y));
      }
      return route;
    }
    for (const [dx, dy] of directions) {
      const x = current.x + dx, y = current.y + dy;
      if (!open(grid, x, y) || seen.has(key(x, y))) continue;
      seen.set(key(x, y), current);
      queue.push({ x, y });
    }
  }
  return [];
}

export function createMaze(seed) {
  const rng = random(seed);
  const grid = Array(WIDTH * HEIGHT).fill(1);
  const stack = [START];
  grid[key(1, 1)] = 0;
  while (stack.length) {
    const cell = stack.at(-1);
    const options = directions.map(([dx, dy]) => ({ x: cell.x + dx * 2, y: cell.y + dy * 2 }))
      .filter(({ x, y }) => x > 0 && x < WIDTH - 1 && y > 0 && y < HEIGHT - 1 && grid[key(x, y)]);
    if (!options.length) {
      stack.pop();
      continue;
    }
    const next = options[Math.floor(rng() * options.length)];
    grid[key((cell.x + next.x) / 2, (cell.y + next.y) / 2)] = 0;
    grid[key(next.x, next.y)] = 0;
    stack.push(next);
  }
  // Extra cross-links give both player and pursuers alternate routes.
  for (let y = 1; y < HEIGHT - 1; y++) {
    for (let x = 1; x < WIDTH - 1; x++) {
      if (!grid[key(x, y)] || rng() > 0.19) continue;
      if ((open(grid, x - 1, y) && open(grid, x + 1, y)) ||
          (open(grid, x, y - 1) && open(grid, x, y + 1))) grid[key(x, y)] = 0;
    }
  }
  return grid;
}

export const center = cell => ({ x: (cell.x + .5) * TILE, y: (cell.y + .5) * TILE });
export const tile = point => ({ x: Math.floor(point.x / TILE), y: Math.floor(point.y / TILE) });

export function objectives(grid) {
  return [{ x: 15, y: 1 }, { x: 1, y: 13 }, { x: 9, y: 7 }].map(center);
}
