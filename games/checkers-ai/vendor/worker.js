/** Web Worker wrapper so deep searches never block the UI thread. */
import {
  getBestMove, legalMoves, applyMove, gameResult, startBoard, evaluateBoard,
  setVariant, setWeights,
} from './checkers-ai.js';

// checkers-ai.js imports the English net statically; the others are fetched on
// demand so an English-only page never pays for them.
const WEIGHT_FILES = {
  english: './weights.js',
  russian: './weights-russian.js',
};

const handlers = {
  variant: async ({ name }) => {
    setVariant(name);
    const { WEIGHTS_B64 } = await import(WEIGHT_FILES[name]);
    const bin = atob(WEIGHTS_B64.replace(/\s+/g, ''));
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    setWeights(u8);
    return name;
  },
  start: () => startBoard(),
  moves: ({ board }) => legalMoves(board),
  apply: ({ board, move }) => applyMove(board, move),
  result: ({ board }) => gameResult(board),
  evaluate: ({ board }) => evaluateBoard(board),
  best: ({ board, opts }) => getBestMove(board, opts),
};

self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  try {
    self.postMessage({ id, ok: true, value: await handlers[type](payload || {}) });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.stack || err) });
  }
};
