import { levels } from "./levels.js";

// Anchors stay fixed; the remaining panes are shuffled and gradually rotated.
const designs = [
  [3, [0, 2, 4, 6], 0],
  [3, [0, 4, 8], 2],
  [3, [0, 8], 4],
  [4, [0, 3, 5, 10, 12, 15], 4],
  [4, [0, 3, 6, 9, 15], 6],
  [4, [0, 6, 9, 15], 8],
  [4, [0, 6, 15], 10],
  [5, [0, 4, 6, 8, 16, 18, 20, 24], 12],
  [5, [0, 4, 7, 12, 17, 20, 24], 14],
  [5, [0, 4, 7, 17, 20, 24], 16],
  [5, [0, 4, 12, 20, 24], 18],
  [5, [0, 9, 15, 24], 21]
];

export function design(id) {
  const index = levels.findIndex(level => level.id === id);
  const [size, anchors, turned] = designs[index];
  const cells = Array.from({ length: size * size }, (_, i) => i);
  const missing = cells.filter(cell => !anchors.includes(cell));
  return { size, anchors, turned, missing };
}

export function randomFor(id) {
  let seed = levels.findIndex(level => level.id === id) + 20261229;
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createMosaic(id, random) {
  const { missing, turned } = design(id);
  const order = [...missing];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const rotation = Object.fromEntries(order.map((cell, index) =>
    [cell, index < turned ? 1 + Math.floor(random() * 3) : 0]));
  return { id, order, rotation, placed: [], mistakes: 0, hints: 0, solved: false };
}

export function rotatePane(round, pane) {
  if (round.solved || !round.order.includes(pane) || round.placed.includes(pane)) return false;
  round.rotation[pane] = (round.rotation[pane] + 1) % 4;
  return true;
}

export function tryPane(round, pane, cell) {
  if (round.solved || !round.order.includes(pane) || !round.order.includes(cell)
    || round.placed.includes(pane) || round.placed.includes(cell)) return "ignored";
  if (pane !== cell || round.rotation[pane] !== 0) {
    round.mistakes++;
    return "wrong";
  }
  round.placed.push(pane);
  round.solved = round.placed.length === round.order.length;
  return round.solved ? "complete" : "correct";
}

export function revealPane(round, pane) {
  if (round.solved || !round.order.includes(pane) || round.placed.includes(pane)) return false;
  round.hints++;
  round.rotation[pane] = 0;
  return true;
}
