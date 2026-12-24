import { allCells, fixed, isGem, random, randomGem } from "./board.js";
import { matches, legalMoves } from "./matches.js";

function drop(index, sourceIndex, segmentTop, segmentBottom, fresh, value) {
  return { index, rows: (index - sourceIndex) / 8, fromIndex: fresh ? null : sourceIndex,
    sourceIndex, fresh, segmentTop, segmentBottom, value };
}

export function refill(state) {
  const drops = [];
  for (let col = 0; col < 8; col++) {
    let bottom = 56 + col;
    while (bottom >= 0) {
      if (fixed(state.board[bottom])) { bottom -= 8; continue; }
      let top = bottom;
      while (top >= 8 && !fixed(state.board[top - 8])) top -= 8;
      let target = bottom;
      for (let source = bottom; source >= top; source -= 8) {
        if (!isGem(state.board[source])) continue;
        state.board[target] = state.board[source];
        if (source !== target) drops.push(drop(target, source, top, bottom, false, state.board[target]));
        target -= 8;
      }
      let source = top - 8;
      while (target >= top) {
        state.board[target] = randomGem(state);
        drops.push(drop(target, source, top, bottom, true, state.board[target]));
        source -= 8;
        target -= 8;
      }
      bottom = top - 8;
    }
  }
  return drops;
}

export function reshuffle(state) {
  const positions = allCells.filter(i => isGem(state.board[i]));
  const pool = positions.map(i => state.board[i]);
  for (let attempt = 0; attempt < 180; attempt++) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    positions.forEach((index, i) => { state.board[index] = pool[i]; });
    if (!matches(state.board).length && legalMoves(state.board).length) return;
  }
  // Extremely rare fallback: fill a fresh stable layout, preserving every fixed tile.
  for (let attempt = 0; attempt < 150; attempt++) {
    for (const i of positions) {
      let value;
      do {
        value = randomGem(state);
      } while ((i % 8 >= 2 && state.board[i - 1] === value && state.board[i - 2] === value)
        || (i >= 16 && state.board[i - 8] === value && state.board[i - 16] === value));
      state.board[i] = value;
    }
    if (!matches(state.board).length && legalMoves(state.board).length) return;
  }
  throw Error("Could not generate a playable board");
}
