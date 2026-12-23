export const SIZE = 8;
export const COLORS = ["F", "W", "L", "M", "S"];
export const NAMES = { F: "Fire", W: "Water", L: "Life", M: "Moon", S: "Sun",
  C: "Chain", V: "Vine", P: "Portal" };
export const isGem = value => typeof value === "string" && COLORS.includes(value[0]);
export const color = value => isGem(value) ? value[0] : null;
export const special = value => isGem(value) ? value[1] || "" : "";
export const fixed = value => ["C", "V", "P"].includes(value);
export const column = index => index % SIZE;
export const row = index => Math.floor(index / SIZE);
export const allCells = Array.from({ length: 64 }, (_, index) => index);

export function neighbors(index) {
  const result = [];
  if (row(index) > 0) result.push(index - SIZE);
  if (row(index) < SIZE - 1) result.push(index + SIZE);
  if (column(index) > 0) result.push(index - 1);
  if (column(index) < SIZE - 1) result.push(index + 1);
  return result;
}

export function area(center, radius) {
  return allCells.filter(i => Math.abs(row(i) - row(center)) <= radius
    && Math.abs(column(i) - column(center)) <= radius);
}

export function portalDestination(board, a, b) {
  const portals = allCells.filter(i => board[i] === "P");
  if (portals.length !== 2) return false;
  const [p, q] = portals;
  return (neighbors(p).includes(a) && neighbors(q).includes(b))
    || (neighbors(q).includes(a) && neighbors(p).includes(b));
}
export function canSwap(board, a, b) {
  return a !== b && isGem(board[a]) && isGem(board[b])
    && (neighbors(a).includes(b) || portalDestination(board, a, b));
}
export function swap(board, a, b) {
  [board[a], board[b]] = [board[b], board[a]];
}

// Xorshift32; every refill is reproducible from the saved seed.
export function random(state) {
  let x = state.seed | 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.seed = x >>> 0 || 1;
  return state.seed / 4294967296;
}
export function randomGem(state) {
  return COLORS[Math.floor(random(state) * COLORS.length)];
}
