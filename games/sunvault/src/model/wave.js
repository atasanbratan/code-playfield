import { isGem, color, special, neighbors } from "./board.js";
import { effectCells, creations, SPECIAL_NAMES } from "./specials.js";
import { refill } from "./gravity.js";

function expand(state, clear, create, strong) {
  const queue = [...clear];
  const handled = new Set();
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const index = queue[cursor];
    if (handled.has(index) || create.has(index)) continue;
    handled.add(index);
    const type = special(state.board[index]);
    if (type) {
      for (const next of effectCells(state, index, type, strong)) {
        if (!clear.has(next)) { clear.add(next); queue.push(next); }
      }
    }
  }
  return clear;
}

function damageBlocks(state, clear) {
  const blocks = new Set();
  for (const i of clear) {
    for (const j of [i, ...neighbors(i)]) {
      if (state.board[j] === "C" || state.board[j] === "V") blocks.add(j);
    }
  }
  const broken = [];
  for (const i of blocks) {
    state.damage[i]--;
    if (state.damage[i] > 0) continue;
    if (state.goal === state.board[i]) state.progress++;
    state.board[i] = null;
    broken.push(i);
    state.score += 100;
  }
  return { damaged: [...blocks], broken };
}

export function resolveWave(state, groups, extra, a, b, strong, depth) {
  const before = state.board.slice();
  const beforeDamage = state.damage.slice();
  const create = creations(groups, a, b);
  const clear = new Set([...groups.flatMap(group => group.cells), ...extra]);
  expand(state, clear, create, strong);
  const { damaged, broken } = damageBlocks(state, clear);
  const cleared = [];
  for (const i of clear) {
    if (!isGem(state.board[i])) continue;
    if (create.has(i) && state.board[i].length === 1) continue;
    if (state.goal === "any" || state.goal === color(state.board[i])) state.progress++;
    state.score += 10 * depth * (strong ? 2 : 1);
    state.board[i] = null;
    cleared.push(i);
  }
  const made = [];
  for (const [index, value] of create) {
    if (state.board[index] !== null && !isGem(state.board[index])) continue;
    state.board[index] = value;
    made.push({ index, type: value.slice(1), value });
    const label = SPECIAL_NAMES[value[1]];
    if (!state.spells.includes(label)) state.spells.push(label);
  }
  const beforeFall = state.board.slice();
  const drops = refill(state);
  return { before, beforeDamage, damageBefore: beforeDamage, beforeFall, after: state.board.slice(),
    damage: state.damage.slice(), groups, targets: [...clear],
    cleared: [...cleared, ...broken], damaged, made, drops, depth };
}
