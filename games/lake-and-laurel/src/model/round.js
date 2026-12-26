import { FACE_IDS, LEVELS, MIN_PAIRS, MAX_PAIRS, faceSet, pairCount } from "./catalog.js";

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(items, random) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

export function createRound(mode, level, difficulty = "auto", seed = Math.floor(Math.random() * 2 ** 32)) {
  const count = pairCount(level, difficulty);
  const ids = faceSet(level, count);
  const tiles = ids.flatMap(face => [face + ":0", face + ":1"]);
  return { mode, level, order: shuffle(tiles, seededRandom(seed)), matched: [], selected: null };
}

export const faceOf = tile => tile.split(":")[0];
export const complete = round => round.matched.length === round.order.length;

export function select(round, tile) {
  if (!round.order.includes(tile) || round.matched.includes(tile) || round.selected === tile) return null;
  if (!round.selected) {
    round.selected = tile;
    return { kind: "select", tiles: [tile] };
  }
  const first = round.selected;
  return { kind: faceOf(first) === faceOf(tile) ? "match" : "miss", tiles: [first, tile] };
}

export function resolveTurn(round, turn) {
  if (!turn || turn.kind === "select" || round.selected !== turn.tiles[0]) return null;
  const [first, second] = turn.tiles;
  if (first === second || !round.order.includes(second) || round.matched.includes(second)) return null;
  const match = faceOf(first) === faceOf(second);
  round.selected = null;
  if (!match) return null;
  round.matched.push(first, second);
  return faceOf(first);
}

export function hintPair(round) {
  const remaining = round.order.filter(id => !round.matched.includes(id));
  const first = remaining.includes(round.selected) ? round.selected : remaining[0];
  return first ? remaining.filter(id => faceOf(id) === faceOf(first)) : [];
}

export function validRound(round, mode) {
  if (round?.mode !== mode || !Number.isInteger(round.level) || round.level < 1 || round.level > LEVELS) return false;
  const { order, matched, selected } = round;
  if (!Array.isArray(order) || !Array.isArray(matched)) return false;
  if (order.length < MIN_PAIRS * 2 || order.length > MAX_PAIRS * 2) return false;
  if (new Set(order).size !== order.length || new Set(matched).size !== matched.length) return false;
  if (!order.every(id => typeof id === "string" && /:[01]$/.test(id) && FACE_IDS.includes(faceOf(id)))) return false;
  if (!order.every(id => order.includes(faceOf(id) + (id.endsWith(":0") ? ":1" : ":0")))) return false;
  if (!matched.every(id => order.includes(id) && matched.includes(faceOf(id) + (id.endsWith(":0") ? ":1" : ":0"))))
    return false;
  return selected === null || (order.includes(selected) && !matched.includes(selected));
}
