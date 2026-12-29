/**
 * checkers-ai.js -- draughts engine + NNUE evaluation, zero dependencies.
 *
 * Two rule sets share one search: English draughts (the default) and Russian
 * draughts, which adds backward captures for men, flying kings, promotion in
 * passing and the Turkish strike, and starts with White.
 *
 * A direct port of the Python engine in ../engine/.  Move generation, the
 * quantised network and the integer arithmetic are identical, so the browser
 * returns exactly the same evaluations as the trainer (verified by
 * tests/test_parity.mjs against web/parity.json).
 *
 * Board geometry: 32 dark squares numbered 0..31, rows top to bottom.
 * Row 0 is WHITE's back rank (BLACK promotes there); row 7 is BLACK's.
 * BLACK sits on rows 5-7, moves towards row 0, and moves first.
 *
 * Public API
 *   startBoard()                      -> { cells, turn, quiet }
 *   legalMoves(board)                 -> [{ from, to, captures, path, promo }]
 *   applyMove(board, move)            -> new board
 *   gameResult(board)                 -> 'ongoing' | 'draw' | 'black' | 'white'
 *   getBestMove(board, opts)          -> { move, score, depth, nodes, ... }
 *   setVariant('english' | 'russian')  -> switch rule sets (clears the table)
 *   setWeights(bytes)                 -> load a net for the current rules
 *
 * Search state is held in function arguments and preallocated typed arrays,
 * so a search allocates nothing and never triggers a GC pause.
 */

import { WEIGHTS_B64 } from './weights.js';

export const EMPTY = 0, W_MAN = 1, W_KING = 2, B_MAN = 3, B_KING = 4;
export const BLACK = 0, WHITE = 1;

const MATE = 100000;
const INF = 1 << 30;
const DRAW_PLIES = 80;

const EMPTY_FLAG = 0, EXACT = 1, LOWER = 2, UPPER = 3;

// Mate scores are counted from the root (`-MATE + ply`).  Stored as they stand,
// the same position read at another ply reports a wrong distance to the mate,
// so they are made node-relative going in and root-relative coming out.
const MATE_BOUND = MATE - 1000;
const toTT = (s, ply) => (s > MATE_BOUND ? s + ply : (s < -MATE_BOUND ? s - ply : s));
const fromTT = (s, ply) => (s > MATE_BOUND ? s - ply : (s < -MATE_BOUND ? s + ply : s));

// skillLevel 1..10 -> depth cap and centipawn jitter (mirrors engine/search.py)
const SKILL_DEPTH = [1, 2, 3, 4, 5, 6, 7, 8, 10, 64];
const SKILL_NOISE = [130, 95, 70, 50, 35, 22, 12, 6, 2, 0];

/* ------------------------------------------------------------------ */
/* geometry                                                            */
/* ------------------------------------------------------------------ */

const SQ = new Int8Array(64).fill(-1);
const ROW = new Int8Array(32);
const COL = new Int8Array(32);
{
  let n = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r + c) & 1) { SQ[r * 8 + c] = n; ROW[n] = r; COL[n] = c; n++; }
    }
  }
}

// direction order matches Python: 0 up-left, 1 up-right, 2 down-left, 3 down-right
const DR = [-1, -1, 1, 1];
const DC = [-1, 1, -1, 1];

const NEIGH = new Int8Array(128).fill(-1);
const JMID = new Int8Array(128).fill(-1);
const JDST = new Int8Array(128).fill(-1);
for (let s = 0; s < 32; s++) {
  const r = ROW[s], c = COL[s];
  for (let d = 0; d < 4; d++) {
    const r1 = r + DR[d], c1 = c + DC[d];
    if (r1 >= 0 && r1 < 8 && c1 >= 0 && c1 < 8) NEIGH[s * 4 + d] = SQ[r1 * 8 + c1];
    const r2 = r + 2 * DR[d], c2 = c + 2 * DC[d];
    if (r2 >= 0 && r2 < 8 && c2 >= 0 && c2 < 8) {
      JMID[s * 4 + d] = SQ[r1 * 8 + c1];
      JDST[s * 4 + d] = SQ[r2 * 8 + c2];
    }
  }
}

// RAY_SQ holds, for every square and direction, the squares going outward from
// it nearest first.  Flying kings need the whole diagonal, not just the
// neighbour, so they walk these instead of NEIGH/JMID.
const RAY_OFF = new Int16Array(128);
const RAY_LEN = new Int8Array(128);
const RAY_SQ = new Int8Array(32 * 4 * 7);
{
  let w = 0;
  for (let s = 0; s < 32; s++) {
    for (let d = 0; d < 4; d++) {
      RAY_OFF[s * 4 + d] = w;
      let r = ROW[s] + DR[d], c = COL[s] + DC[d];
      while (r >= 0 && r < 8 && c >= 0 && c < 8) {
        RAY_SQ[w++] = SQ[r * 8 + c];
        r += DR[d]; c += DC[d];
      }
      RAY_LEN[s * 4 + d] = w - RAY_OFF[s * 4 + d];
    }
  }
}

const PROMO = [0x0000000F, 0xF0000000 | 0];
const START_BLACK = 0xFFF00000 | 0;
const START_WHITE = 0x00000FFF;

function popcnt(x) {
  x = x - ((x >> 1) & 0x55555555);
  x = (x & 0x33333333) + ((x >> 2) & 0x33333333);
  x = (x + (x >> 4)) & 0x0f0f0f0f;
  x = x + (x >> 8);
  x = x + (x >> 16);
  return x & 0x3f;
}

const lsbIndex = (lsb) => 31 - Math.clz32(lsb);

/* ------------------------------------------------------------------ */
/* zobrist (two independent 32-bit keys: index + verification)          */
/* ------------------------------------------------------------------ */

const Z1 = new Int32Array(128);
const Z2 = new Int32Array(128);
let ZS1 = 0, ZS2 = 0;
{
  // xorshift32 with a fixed seed keeps the tables reproducible
  let st = 0x9E3779B9 | 0;
  const next = () => {
    st ^= st << 13; st |= 0; st ^= st >>> 17; st ^= st << 5; st |= 0;
    return st;
  };
  for (let i = 0; i < 128; i++) { Z1[i] = next(); Z2[i] = next(); }
  ZS1 = next(); ZS2 = next();
}

/* ------------------------------------------------------------------ */
/* NNUE weights                                                        */
/* ------------------------------------------------------------------ */

const N_IN = 128, N_H1 = 64, N_H2 = 32;
const QA = 127, QW = 64, OUT_DEN = QA * QW, EVAL_SCALE = 1000, EVAL_CLAMP = 9000;

let W1, B1, W2, B2, W3, B3 = 0;
const ACC = new Int32Array(N_H1);
const A1 = new Int32Array(N_H1);
const A2 = new Int32Array(N_H2);

function decodeBase64(b64) {
  if (typeof atob === 'function') {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

export function setWeights(bytes) {
  // Node's Buffer is a Uint8Array, but its slice() returns a view on the shared
  // pool instead of a copy, which would make the bias arrays below wrap the
  // whole pool.  Copy it into a plain Uint8Array first.
  const u8 = bytes.constructor === Uint8Array ? bytes : new Uint8Array(bytes);
  if (u8[0] !== 67 || u8[1] !== 75 || u8[2] !== 78 || u8[3] !== 49) {
    throw new Error('checkers-ai: bad weight magic');
  }
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const nIn = dv.getUint16(4, true), nH1 = dv.getUint16(6, true), nH2 = dv.getUint16(8, true);
  if (nIn !== N_IN || nH1 !== N_H1 || nH2 !== N_H2) {
    throw new Error(`checkers-ai: unexpected architecture ${nIn}/${nH1}/${nH2}`);
  }
  let o = 10;
  W1 = new Int8Array(u8.buffer, u8.byteOffset + o, N_IN * N_H1); o += N_IN * N_H1;
  B1 = new Int32Array(u8.slice(o, o + 4 * N_H1).buffer); o += 4 * N_H1;
  W2 = new Int8Array(u8.buffer, u8.byteOffset + o, N_H2 * N_H1); o += N_H2 * N_H1;
  B2 = new Int32Array(u8.slice(o, o + 4 * N_H2).buffer); o += 4 * N_H2;
  W3 = new Int8Array(u8.buffer, u8.byteOffset + o, N_H2); o += N_H2;
  B3 = dv.getInt32(o, true);
  clearTT();
}

/**
 * Integer NNUE forward pass, from the side-to-move's perspective.
 * Mirrors engine/nnue.py exactly: `>> 6` is an arithmetic shift and matches
 * Python's floor division by 64, including for negative accumulators.
 */
function evaluate(men, kings, white, black, turn) {
  ACC.set(B1);
  const flip = turn === WHITE;
  let b = turn === BLACK ? black : white;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    const r = flip ? 31 - s : s;
    const o = ((men & lsb) !== 0 ? r : 32 + r) * N_H1;
    for (let j = 0; j < N_H1; j++) ACC[j] += W1[o + j];
  }
  b = turn === BLACK ? white : black;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    const r = flip ? 31 - s : s;
    const o = ((men & lsb) !== 0 ? 64 + r : 96 + r) * N_H1;
    for (let j = 0; j < N_H1; j++) ACC[j] += W1[o + j];
  }
  for (let j = 0; j < N_H1; j++) {
    const v = ACC[j];
    A1[j] = v < 0 ? 0 : (v > 127 ? 127 : v);
  }
  for (let k = 0; k < N_H2; k++) {
    let s = B2[k];
    const o = k * N_H1;
    for (let j = 0; j < N_H1; j++) s += W2[o + j] * A1[j];
    s >>= 6;
    A2[k] = s < 0 ? 0 : (s > 127 ? 127 : s);
  }
  let acc3 = B3;
  for (let k = 0; k < N_H2; k++) acc3 += W3[k] * A2[k];
  const cp = Math.floor(acc3 * EVAL_SCALE / OUT_DEN);
  return cp < -EVAL_CLAMP ? -EVAL_CLAMP : (cp > EVAL_CLAMP ? EVAL_CLAMP : cp);
}

/* ------------------------------------------------------------------ */
/* move generation                                                      */
/* ------------------------------------------------------------------ */
// A move is two ints: enc = from | to<<5 | promo<<10, and a captured mask.

const MAX_PLY = 128;
const MAX_MOVES = 96;
const PLY_STRIDE = MAX_MOVES * 2;
const MOVES = new Int32Array(MAX_PLY * PLY_STRIDE);
const ORD = new Int32Array(MAX_MOVES);

function growCaptures(sq, king, player, ownRest, oppMen, oppKings, startSq, caps, base, cnt) {
  const opp = oppMen | oppKings;
  const blocked = ownRest | opp;
  const d0 = king ? 0 : (player === BLACK ? 0 : 2);
  const d1 = king ? 3 : d0 + 1;
  let extended = false;
  for (let d = d0; d <= d1; d++) {
    const mid = JMID[sq * 4 + d];
    if (mid < 0) continue;
    const midBit = 1 << mid;
    if ((opp & midBit) === 0) continue;
    const dst = JDST[sq * 4 + d];
    if ((blocked & (1 << dst)) !== 0) continue;
    extended = true;
    if (!king && (PROMO[player] & (1 << dst)) !== 0) {
      // a man crowned by a jump must stop on the king row
      if (cnt < MAX_MOVES) {
        MOVES[base + cnt * 2] = startSq | (dst << 5) | (1 << 10);
        MOVES[base + cnt * 2 + 1] = caps | midBit;
        cnt++;
      }
      continue;
    }
    cnt = growCaptures(dst, king, player, ownRest, oppMen & ~midBit,
                       oppKings & ~midBit, startSq, caps | midBit, base, cnt);
  }
  if (!extended && caps !== 0 && cnt < MAX_MOVES) {
    MOVES[base + cnt * 2] = startSq | (sq << 5);
    MOVES[base + cnt * 2 + 1] = caps;
    cnt++;
  }
  return cnt;
}

function genCapturesEnglish(men, kings, white, black, turn, base) {
  const own = turn === BLACK ? black : white;
  const opp = turn === BLACK ? white : black;
  const oppMen = opp & men, oppKings = opp & kings;
  let cnt = 0, b = own;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    cnt = growCaptures(lsbIndex(lsb), (kings & lsb) !== 0, turn, own & ~lsb,
                       oppMen, oppKings, lsbIndex(lsb), 0, base, cnt);
  }
  return cnt;
}

function genQuietEnglish(men, kings, white, black, turn, base) {
  const own = turn === BLACK ? black : white;
  const occ = white | black;
  const promo = PROMO[turn];
  let cnt = 0, b = own;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    const king = (kings & lsb) !== 0;
    const d0 = king ? 0 : (turn === BLACK ? 0 : 2);
    const d1 = king ? 3 : d0 + 1;
    for (let d = d0; d <= d1; d++) {
      const dst = NEIGH[s * 4 + d];
      if (dst < 0 || (occ & (1 << dst)) !== 0) continue;
      const crowned = !king && (promo & (1 << dst)) !== 0;
      if (cnt < MAX_MOVES) {
        MOVES[base + cnt * 2] = s | (dst << 5) | (crowned ? 1 << 10 : 0);
        MOVES[base + cnt * 2 + 1] = 0;
        cnt++;
      }
    }
  }
  return cnt;
}

/**
 * Russian draughts capture growth.
 *
 * `oppAll` is every enemy piece as it stood when the move began: captured ones
 * stay physically on the board until the move ends (the Turkish strike), so
 * they still block, even though `oppAll & ~caps` is all that can still be
 * taken.  A man crowned mid-sequence is promoted at once and carries on as a
 * flying king (promotion in passing).
 */
/** Can a king standing on `sq` take anything?  Mirrors the victim search in
 *  growRussian, without building moves. */
function canGrowKing(sq, ownRest, oppAll, caps) {
  const blocked = ownRest | oppAll, live = oppAll & ~caps;
  for (let d = 0; d < 4; d++) {
    const off = RAY_OFF[sq * 4 + d], len = RAY_LEN[sq * 4 + d];
    let i = 0;
    while (i < len && (blocked & (1 << RAY_SQ[off + i])) === 0) i++;
    if (i + 1 >= len) continue;                        // no square behind it
    if ((live & (1 << RAY_SQ[off + i])) === 0) continue;
    if ((blocked & (1 << RAY_SQ[off + i + 1])) === 0) return true;
  }
  return false;
}

function growRussian(sq, king, crowned, player, ownRest, oppAll, caps,
                     startSq, base, cnt) {
  const blocked = ownRest | oppAll;
  const live = oppAll & ~caps;
  let extended = false;

  if (king) {
    for (let d = 0; d < 4; d++) {
      const off = RAY_OFF[sq * 4 + d], len = RAY_LEN[sq * 4 + d];
      let i = 0;
      while (i < len && (blocked & (1 << RAY_SQ[off + i])) === 0) i++;
      if (i >= len) continue;
      const vbit = 1 << RAY_SQ[off + i];
      if ((live & vbit) === 0) continue;   // ours, or already captured
      // IDF 4.6: the king is obliged to carry the capture on, "if needed
      // turning a corner towards the piece that can be taken", so a landing
      // square that ends the sequence counts only when no square behind this
      // victim lets it continue.  Choosing between directions stays free (4.13).
      let land = 0, go = 0;
      for (let j = i + 1; j < len; j++) {
        const dst = RAY_SQ[off + j];
        if ((blocked & (1 << dst)) !== 0) break;
        land |= 1 << dst;
        if (canGrowKing(dst, ownRest, oppAll, caps | vbit)) go |= 1 << dst;
      }
      if (land === 0) continue;
      extended = true;
      const keep = go || land;
      for (let j = i + 1; j < len; j++) {
        const dst = RAY_SQ[off + j];
        if ((blocked & (1 << dst)) !== 0) break;
        if ((keep & (1 << dst)) === 0) continue;
        cnt = growRussian(dst, true, crowned, player, ownRest, oppAll,
                          caps | vbit, startSq, base, cnt);
      }
    }
  } else {
    for (let d = 0; d < 4; d++) {          // men capture backwards too
      const mid = JMID[sq * 4 + d];
      if (mid < 0) continue;
      const midBit = 1 << mid;
      if ((live & midBit) === 0) continue;
      const dst = JDST[sq * 4 + d];
      if ((blocked & (1 << dst)) !== 0) continue;
      extended = true;
      const nowKing = (PROMO[player] & (1 << dst)) !== 0;
      cnt = growRussian(dst, nowKing, crowned || nowKing, player, ownRest,
                        oppAll, caps | midBit, startSq, base, cnt);
    }
  }

  if (!extended && caps !== 0 && cnt < MAX_MOVES) {
    MOVES[base + cnt * 2] = startSq | (sq << 5) | (crowned ? 1 << 10 : 0);
    MOVES[base + cnt * 2 + 1] = caps;
    cnt++;
  }
  return cnt;
}

function genCapturesRussian(men, kings, white, black, turn, base) {
  const own = turn === BLACK ? black : white;
  const opp = turn === BLACK ? white : black;
  let cnt = 0, b = own;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    cnt = growRussian(s, (kings & lsb) !== 0, false, turn, own & ~lsb, opp,
                      0, s, base, cnt);
  }
  return cnt;
}

function genQuietRussian(men, kings, white, black, turn, base) {
  const own = turn === BLACK ? black : white;
  const occ = white | black;
  const promo = PROMO[turn];
  let cnt = 0, b = own;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    if ((kings & lsb) !== 0) {
      for (let d = 0; d < 4; d++) {        // flying king: slide while empty
        const off = RAY_OFF[s * 4 + d], len = RAY_LEN[s * 4 + d];
        for (let i = 0; i < len; i++) {
          const dst = RAY_SQ[off + i];
          if ((occ & (1 << dst)) !== 0) break;
          if (cnt < MAX_MOVES) {
            MOVES[base + cnt * 2] = s | (dst << 5);
            MOVES[base + cnt * 2 + 1] = 0;
            cnt++;
          }
        }
      }
    } else {
      const d0 = turn === BLACK ? 0 : 2;   // men still only move forwards
      for (let d = d0; d <= d0 + 1; d++) {
        const dst = NEIGH[s * 4 + d];
        if (dst < 0 || (occ & (1 << dst)) !== 0) continue;
        if (cnt < MAX_MOVES) {
          MOVES[base + cnt * 2] =
            s | (dst << 5) | ((promo & (1 << dst)) !== 0 ? 1 << 10 : 0);
          MOVES[base + cnt * 2 + 1] = 0;
          cnt++;
        }
      }
    }
  }
  return cnt;
}

/* ------------------------------------------------------------------ */
/* rule set                                                             */
/* ------------------------------------------------------------------ */
// Only generation and the first mover differ; the search is shared, exactly as
// engine/search.py binds a variant module once per Searcher.

let variantName = 'english';
let genCaptures = genCapturesEnglish;
let genQuiet = genQuietEnglish;
let firstMover = BLACK;

export function getVariant() { return variantName; }

/** Switch rule sets.  Stored scores and moves are rule-specific, so the
 *  transposition table is cleared.  Weights are NOT changed: load the matching
 *  net with setWeights(). */
export function setVariant(name) {
  if (name !== 'english' && name !== 'russian') {
    throw new Error(`checkers-ai: unknown variant ${name}`);
  }
  variantName = name;
  const russian = name === 'russian';
  genCaptures = russian ? genCapturesRussian : genCapturesEnglish;
  genQuiet = russian ? genQuietRussian : genQuietEnglish;
  firstMover = russian ? WHITE : BLACK;
  clearTT();
}

function genMoves(men, kings, white, black, turn, base) {
  const cnt = genCaptures(men, kings, white, black, turn, base);
  return cnt !== 0 ? cnt : genQuiet(men, kings, white, black, turn, base);
}

/* ------------------------------------------------------------------ */
/* make move (writes to scratch slots; callers copy out immediately)     */
/* ------------------------------------------------------------------ */

let S_men = 0, S_kings = 0, S_white = 0, S_black = 0, S_quiet = 0, S_k1 = 0, S_k2 = 0;

function applyInto(men, kings, white, black, turn, quiet, k1, k2, enc, cap) {
  const from = enc & 31, to = (enc >> 5) & 31, promo = (enc >> 10) & 1;
  const fromBit = 1 << from, toBit = 1 << to;
  const wasKing = (kings & fromBit) !== 0;

  let nMen = men & ~fromBit, nKings = kings & ~fromBit;
  let nWhite = white, nBlack = black;
  if (turn === BLACK) nBlack = (black ^ fromBit) | toBit;
  else nWhite = (white ^ fromBit) | toBit;
  if (wasKing || promo) nKings |= toBit; else nMen |= toBit;

  const srcT = turn === BLACK ? (wasKing ? 3 : 2) : (wasKing ? 1 : 0);
  const dstT = turn === BLACK ? ((wasKing || promo) ? 3 : 2) : ((wasKing || promo) ? 1 : 0);
  let n1 = k1 ^ ZS1 ^ Z1[from * 4 + srcT] ^ Z1[to * 4 + dstT];
  let n2 = k2 ^ ZS2 ^ Z2[from * 4 + srcT] ^ Z2[to * 4 + dstT];

  if (cap !== 0) {
    let b = cap;
    while (b) {
      const lsb = b & -b; b ^= lsb;
      const s = lsbIndex(lsb);
      const t = (white & lsb) !== 0 ? ((kings & lsb) !== 0 ? 1 : 0)
                                    : ((kings & lsb) !== 0 ? 3 : 2);
      n1 ^= Z1[s * 4 + t]; n2 ^= Z2[s * 4 + t];
    }
    nMen &= ~cap; nKings &= ~cap; nWhite &= ~cap; nBlack &= ~cap;
  }

  S_men = nMen; S_kings = nKings; S_white = nWhite; S_black = nBlack;
  S_quiet = (cap !== 0 || !wasKing) ? 0 : quiet + 1;
  S_k1 = n1; S_k2 = n2;
}

function zobristOf(men, kings, white, black, turn) {
  let k1 = 0, k2 = 0;
  let b = white | black;
  while (b) {
    const lsb = b & -b; b ^= lsb;
    const s = lsbIndex(lsb);
    const t = (white & lsb) !== 0 ? ((kings & lsb) !== 0 ? 1 : 0)
                                  : ((kings & lsb) !== 0 ? 3 : 2);
    k1 ^= Z1[s * 4 + t]; k2 ^= Z2[s * 4 + t];
  }
  if (turn === WHITE) { k1 ^= ZS1; k2 ^= ZS2; }
  return [k1, k2];
}

/* ------------------------------------------------------------------ */
/* transposition table                                                  */
/* ------------------------------------------------------------------ */

const TT_BITS = 18;
const TT_SIZE = 1 << TT_BITS;
const TT_MASK = TT_SIZE - 1;
const ttCheck = new Int32Array(TT_SIZE);
const ttScore = new Int32Array(TT_SIZE);
const ttMove = new Int32Array(TT_SIZE);
const ttDepth = new Int8Array(TT_SIZE);
const ttFlag = new Uint8Array(TT_SIZE);

export function clearTT() { ttFlag.fill(0); }

// weights are loaded here, after the table clearTT() resets
setWeights(decodeBase64(WEIGHTS_B64.replace(/\s+/g, '')));

/* ------------------------------------------------------------------ */
/* search                                                               */
/* ------------------------------------------------------------------ */

const nowMs = (typeof performance !== 'undefined' && performance.now)
  ? () => performance.now() : () => Date.now();

let nodes = 0, deadline = Infinity, timedOut = false;

function orderMoves(base, cnt, ttEnc) {
  for (let i = 0; i < cnt; i++) {
    const enc = MOVES[base + i * 2];
    const cap = MOVES[base + i * 2 + 1];
    ORD[i] = (ttEnc !== 0 && enc === ttEnc)
      ? 1 << 20
      : (popcnt(cap) << 1) + ((enc >> 10) & 1);
  }
  for (let i = 1; i < cnt; i++) {
    const o = ORD[i], a = MOVES[base + i * 2], c = MOVES[base + i * 2 + 1];
    let j = i - 1;
    while (j >= 0 && ORD[j] < o) {
      ORD[j + 1] = ORD[j];
      MOVES[base + (j + 1) * 2] = MOVES[base + j * 2];
      MOVES[base + (j + 1) * 2 + 1] = MOVES[base + j * 2 + 1];
      j--;
    }
    ORD[j + 1] = o;
    MOVES[base + (j + 1) * 2] = a;
    MOVES[base + (j + 1) * 2 + 1] = c;
  }
}

/** Captures are mandatory, so a capturing position has no stand-pat option:
 *  keep searching while takes are forced and every exchange resolves itself. */
function qsearch(men, kings, white, black, turn, quiet, alpha, beta, ply) {
  nodes++;
  if (ply >= MAX_PLY - 2) return evaluate(men, kings, white, black, turn);
  const base = ply * PLY_STRIDE;
  let cnt = genCaptures(men, kings, white, black, turn, base);
  if (cnt === 0) {
    if (genQuiet(men, kings, white, black, turn, base) === 0) return -MATE + ply;
    return evaluate(men, kings, white, black, turn);
  }
  let best = -INF;
  for (let i = 0; i < cnt; i++) {
    applyInto(men, kings, white, black, turn, quiet, 0, 0,
              MOVES[base + i * 2], MOVES[base + i * 2 + 1]);
    const sc = -qsearch(S_men, S_kings, S_white, S_black, 1 - turn, S_quiet,
                        -beta, -alpha, ply + 1);
    if (sc > best) {
      best = sc;
      if (sc > alpha) { alpha = sc; if (alpha >= beta) break; }
    }
  }
  return best;
}

function negamax(men, kings, white, black, turn, quiet, k1, k2,
                 depth, alpha, beta, ply) {
  nodes++;
  if ((nodes & 1023) === 0 && nowMs() > deadline) timedOut = true;
  if (timedOut) return 0;

  const alphaOrig = alpha;
  // The Zobrist key has no room for the no-progress counter, so a score from a
  // line that ran into the draw limit must not be reused by a line that cannot
  // reach it.  Captures reset the counter, so the quiescence search below
  // cannot push it past this bound either.
  const ttOk = quiet + depth < DRAW_PLIES;
  const idx = k1 & TT_MASK;
  let ttEnc = 0;
  if (ttOk && ttFlag[idx] !== EMPTY_FLAG && ttCheck[idx] === k2) {
    if (ttDepth[idx] >= depth) {
      const sc = fromTT(ttScore[idx], ply), fl = ttFlag[idx];
      if (fl === EXACT) return sc;
      if (fl === LOWER) { if (sc > alpha) alpha = sc; }
      else if (sc < beta) beta = sc;
      if (alpha >= beta) return sc;
    }
    ttEnc = ttMove[idx];
  }

  const base = ply * PLY_STRIDE;
  const cnt = genMoves(men, kings, white, black, turn, base);
  if (cnt === 0) return -MATE + ply;
  if (quiet >= DRAW_PLIES) return 0;
  if (depth <= 0) return qsearch(men, kings, white, black, turn, quiet, alpha, beta, ply);

  if (cnt > 1) orderMoves(base, cnt, ttEnc);

  let best = -INF;
  let bestEnc = MOVES[base];
  for (let i = 0; i < cnt; i++) {
    const enc = MOVES[base + i * 2], cap = MOVES[base + i * 2 + 1];
    applyInto(men, kings, white, black, turn, quiet, k1, k2, enc, cap);
    const sc = -negamax(S_men, S_kings, S_white, S_black, 1 - turn, S_quiet,
                        S_k1, S_k2, depth - 1, -beta, -alpha, ply + 1);
    if (sc > best) {
      best = sc; bestEnc = enc;
      if (sc > alpha) { alpha = sc; if (alpha >= beta) break; }
    }
  }

  if (!timedOut && ttOk) {
    ttCheck[idx] = k2;
    ttScore[idx] = toTT(best, ply);
    ttMove[idx] = bestEnc;
    ttDepth[idx] = depth > 127 ? 127 : depth;
    ttFlag[idx] = best <= alphaOrig ? UPPER : (best >= beta ? LOWER : EXACT);
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* board <-> bitboard plumbing and the public API                       */
/* ------------------------------------------------------------------ */

function toBits(board) {
  let men = 0, kings = 0, white = 0, black = 0;
  const cells = board.cells;
  for (let s = 0; s < 32; s++) {
    const v = cells[s];
    if (v === EMPTY) continue;
    const bit = 1 << s;
    if (v === W_MAN || v === W_KING) white |= bit; else black |= bit;
    if (v === W_MAN || v === B_MAN) men |= bit; else kings |= bit;
  }
  return { men, kings, white, black, turn: board.turn | 0, quiet: board.quiet | 0 };
}

export function startBoard() {
  const cells = new Int8Array(32);
  for (let s = 0; s < 12; s++) cells[s] = W_MAN;
  for (let s = 20; s < 32; s++) cells[s] = B_MAN;
  return { cells, turn: firstMover, quiet: 0 };
}

/** Reconstruct the hop-by-hop path of a jump, for animation. */
function findPath(st, from, to, cap) {
  const path = [from];
  const walk = (sq, king, ownRest, oppMen, oppKings, remaining) => {
    if (remaining === 0) return sq === to;
    const opp = oppMen | oppKings;
    const blocked = ownRest | opp;
    const d0 = king ? 0 : (st.turn === BLACK ? 0 : 2);
    const d1 = king ? 3 : d0 + 1;
    for (let d = d0; d <= d1; d++) {
      const mid = JMID[sq * 4 + d];
      if (mid < 0) continue;
      const midBit = 1 << mid;
      if ((remaining & midBit) === 0 || (opp & midBit) === 0) continue;
      const dst = JDST[sq * 4 + d];
      if ((blocked & (1 << dst)) !== 0) continue;
      path.push(dst);
      const crowned = !king && (PROMO[st.turn] & (1 << dst)) !== 0;
      if (crowned
        ? (remaining === midBit && dst === to)
        : walk(dst, king, ownRest, oppMen & ~midBit, oppKings & ~midBit,
               remaining & ~midBit)) return true;
      path.pop();
    }
    return false;
  };
  const own = st.turn === BLACK ? st.black : st.white;
  const opp = st.turn === BLACK ? st.white : st.black;
  const ok = walk(from, (st.kings & (1 << from)) !== 0, own & ~(1 << from),
                  opp & st.men, opp & st.kings, cap);
  return ok ? path : [from, to];
}

/** The Russian equivalent: flying hops, and captured pieces still blocking. */
function findPathRussian(st, from, to, cap) {
  const path = [from];
  const oppAll = st.turn === BLACK ? st.white : st.black;
  const ownRest = (st.turn === BLACK ? st.black : st.white) & ~(1 << from);
  const blocked = ownRest | oppAll;
  const walk = (sq, king, caps) => {
    if (caps === cap) return sq === to;
    const live = oppAll & ~caps;
    if (king) {
      for (let d = 0; d < 4; d++) {
        const off = RAY_OFF[sq * 4 + d], len = RAY_LEN[sq * 4 + d];
        let i = 0;
        while (i < len && (blocked & (1 << RAY_SQ[off + i])) === 0) i++;
        if (i >= len) continue;
        const vbit = 1 << RAY_SQ[off + i];
        if ((live & vbit) === 0 || (cap & vbit) === 0) continue;
        for (let j = i + 1; j < len; j++) {
          const dst = RAY_SQ[off + j];
          if ((blocked & (1 << dst)) !== 0) break;
          path.push(dst);
          if (walk(dst, true, caps | vbit)) return true;
          path.pop();
        }
      }
    } else {
      for (let d = 0; d < 4; d++) {
        const mid = JMID[sq * 4 + d];
        if (mid < 0) continue;
        const midBit = 1 << mid;
        if ((live & midBit) === 0 || (cap & midBit) === 0) continue;
        const dst = JDST[sq * 4 + d];
        if ((blocked & (1 << dst)) !== 0) continue;
        path.push(dst);
        if (walk(dst, (PROMO[st.turn] & (1 << dst)) !== 0, caps | midBit)) return true;
        path.pop();
      }
    }
    return false;
  };
  return walk(from, (st.kings & (1 << from)) !== 0, 0) ? path : [from, to];
}

function decodeMove(st, enc, cap) {
  const from = enc & 31, to = (enc >> 5) & 31;
  const captures = [];
  let b = cap;
  while (b) { const lsb = b & -b; b ^= lsb; captures.push(lsbIndex(lsb)); }
  return {
    from, to, captures,
    promo: ((enc >> 10) & 1) === 1,
    path: cap === 0 ? [from, to]
      : (variantName === 'russian' ? findPathRussian(st, from, to, cap)
                                   : findPath(st, from, to, cap)),
  };
}

export function legalMoves(board) {
  const st = toBits(board);
  const cnt = genMoves(st.men, st.kings, st.white, st.black, st.turn, 0);
  const out = [];
  for (let i = 0; i < cnt; i++) out.push(decodeMove(st, MOVES[i * 2], MOVES[i * 2 + 1]));
  return out;
}

export function applyMove(board, move) {
  const st = toBits(board);
  let cap = 0;
  for (const s of (move.captures || [])) cap |= 1 << s;
  const enc = (move.from & 31) | ((move.to & 31) << 5) | (move.promo ? 1 << 10 : 0);
  applyInto(st.men, st.kings, st.white, st.black, st.turn, st.quiet, 0, 0, enc, cap);
  const cells = new Int8Array(32);
  for (let s = 0; s < 32; s++) {
    const bit = 1 << s;
    if ((S_white & bit) !== 0) cells[s] = (S_kings & bit) !== 0 ? W_KING : W_MAN;
    else if ((S_black & bit) !== 0) cells[s] = (S_kings & bit) !== 0 ? B_KING : B_MAN;
  }
  return { cells, turn: 1 - st.turn, quiet: S_quiet };
}

export function gameResult(board) {
  const st = toBits(board);
  if (genMoves(st.men, st.kings, st.white, st.black, st.turn, 0) === 0) {
    return st.turn === BLACK ? 'white' : 'black';
  }
  if (st.quiet >= DRAW_PLIES) return 'draw';
  return 'ongoing';
}

export function evaluateBoard(board) {
  const st = toBits(board);
  return evaluate(st.men, st.kings, st.white, st.black, st.turn);
}

/** Node counter for perft-style verification of the generator. */
export function perft(board, depth) {
  const st = toBits(board);
  const go = (men, kings, white, black, turn, d, ply) => {
    if (d === 0) return 1;
    const base = ply * PLY_STRIDE;
    const cnt = genMoves(men, kings, white, black, turn, base);
    if (d === 1) return cnt;
    let total = 0;
    const encs = new Int32Array(cnt * 2);
    for (let i = 0; i < cnt * 2; i++) encs[i] = MOVES[base + i];
    for (let i = 0; i < cnt; i++) {
      applyInto(men, kings, white, black, turn, 0, 0, 0, encs[i * 2], encs[i * 2 + 1]);
      total += go(S_men, S_kings, S_white, S_black, 1 - turn, d - 1, ply + 1);
    }
    return total;
  };
  return go(st.men, st.kings, st.white, st.black, st.turn, depth, 0);
}

/**
 * Pick a move.
 * @param board  { cells, turn, quiet }
 * @param opts   { maxTimeMs = 150, maxDepth = 10, skillLevel = 10 }
 */
export function getBestMove(board, opts = {}) {
  const maxTimeMs = opts.maxTimeMs ?? 150;
  const maxDepth = opts.maxDepth ?? 10;
  const skill = Math.min(10, Math.max(1, opts.skillLevel ?? 10));
  const depthCap = Math.min(maxDepth, SKILL_DEPTH[skill - 1]);
  const noise = SKILL_NOISE[skill - 1];

  const st = toBits(board);
  const t0 = nowMs();
  nodes = 0; timedOut = false;
  deadline = maxTimeMs > 0 ? t0 + maxTimeMs : Infinity;

  const rootCnt = genMoves(st.men, st.kings, st.white, st.black, st.turn, 0);
  if (rootCnt === 0) {
    return { move: null, score: -MATE, depth: 0, nodes: 0, elapsed: 0, nps: 0, moves: 0 };
  }

  // snapshot the root moves: deeper plies reuse the shared move buffer
  let rootEnc = new Int32Array(rootCnt);
  let rootCap = new Int32Array(rootCnt);
  for (let i = 0; i < rootCnt; i++) {
    rootEnc[i] = MOVES[i * 2];
    rootCap[i] = MOVES[i * 2 + 1];
  }
  const [k1, k2] = zobristOf(st.men, st.kings, st.white, st.black, st.turn);

  let bestEnc = rootEnc[0], bestCap = rootCap[0], bestScore = 0, reached = 0;
  let scores = new Int32Array(rootCnt);

  if (rootCnt === 1) {
    const mv = decodeMove(st, bestEnc, bestCap);
    return { move: mv, score: 0, depth: 0, nodes: 1, elapsed: nowMs() - t0,
             nps: 0, moves: 1, forced: true };
  }

  for (let depth = 1; depth <= depthCap; depth++) {
    let alpha = -INF;
    const iterScores = new Int32Array(rootCnt);
    let aborted = false;
    for (let i = 0; i < rootCnt; i++) {
      applyInto(st.men, st.kings, st.white, st.black, st.turn, st.quiet,
                k1, k2, rootEnc[i], rootCap[i]);
      const sc = -negamax(S_men, S_kings, S_white, S_black, 1 - st.turn, S_quiet,
                          S_k1, S_k2, depth - 1, -INF, -alpha, 1);
      if (timedOut) { aborted = true; break; }
      iterScores[i] = sc;
      // Narrowing alpha leaves every move it prunes with an upper bound rather
      // than its real score.  That is fine when only the best move is wanted,
      // but the skill levels below 10 pick from the whole list, so for them the
      // root is searched with a full window.
      if (sc > alpha && noise === 0) alpha = sc;
    }
    if (aborted) break;

    // sort root moves by score so the next iteration searches the best first
    const order = Array.from({ length: rootCnt }, (_, i) => i)
      .sort((a, b) => iterScores[b] - iterScores[a]);
    const ne = new Int32Array(rootCnt), nc = new Int32Array(rootCnt);
    for (let i = 0; i < rootCnt; i++) {
      ne[i] = rootEnc[order[i]]; nc[i] = rootCap[order[i]];
      scores[i] = iterScores[order[i]];
    }
    rootEnc = ne; rootCap = nc;
    bestEnc = rootEnc[0]; bestCap = rootCap[0]; bestScore = scores[0];
    reached = depth;
    if (Math.abs(bestScore) > MATE - 1000) break;  // forced result found
  }

  let chosenEnc = bestEnc, chosenCap = bestCap;
  if (noise > 0 && rootCnt > 1) {
    let bi = 0, bv = -INF;
    for (let i = 0; i < rootCnt; i++) {
      // matches Python's randint(-noise, noise): symmetric, both ends included
      const v = scores[i] + (Math.floor(Math.random() * (2 * noise + 1)) - noise);
      if (v > bv) { bv = v; bi = i; }
    }
    chosenEnc = rootEnc[bi]; chosenCap = rootCap[bi];
  }

  const elapsed = nowMs() - t0;
  return {
    move: decodeMove(st, chosenEnc, chosenCap),
    score: bestScore,
    depth: reached,
    nodes,
    elapsed,
    nps: elapsed > 0 ? Math.round(nodes / (elapsed / 1000)) : 0,
    moves: rootCnt,
  };
}

export const SKILL_LABELS = ['Easy', 'Easy+', 'Medium', 'Medium+', 'Hard',
  'Hard+', 'Expert', 'Expert+', 'Master', 'God Mode'];
