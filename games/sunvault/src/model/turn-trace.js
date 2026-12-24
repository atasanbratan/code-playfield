import { swap } from "./board.js";

// Piece IDs describe a single turn. They never enter the saved game or affect its RNG.
export function createTurnTrace(board, a, b) {
  let sequence = 0;
  const nextId = () => sequence++;
  const beforeIds = board.map(value => value ? nextId() : null);
  const swappedIds = beforeIds.slice();
  swap(swappedIds, a, b);
  let ids = swappedIds.slice();

  function wave(step) {
    const idsBefore = ids.slice();
    const cleared = new Set(step.cleared);
    const idsBeforeFall = step.beforeFall.map((value, i) =>
      !value ? null : cleared.has(i) || idsBefore[i] === null ? nextId() : idsBefore[i]);
    const sources = new Set(step.drops.filter(drop => !drop.fresh).map(drop => drop.fromIndex));
    ids = idsBeforeFall.map((id, i) => sources.has(i) ? null : id);
    for (const drop of step.drops) {
      drop.id = drop.fresh ? nextId() : idsBeforeFall[drop.fromIndex];
      ids[drop.index] = drop.id;
    }
    return { ...step, idsBefore, idsBeforeFall, idsAfter: ids.slice() };
  }

  // A free reshuffle has no gravity trajectory. Mark all reset movable identities as new.
  function final(board, rearranged) {
    if (rearranged) return board.map((value, i) => value && /^[CVP]$/.test(value) ? ids[i] : nextId());
    return ids.slice();
  }
  return { beforeIds, swappedIds, wave, final };
}

export function hudSnapshot(state) {
  const { moves, progress, score, energy, rune, streak, empowered, status, goal, target, level,
    guardianUsed, refunds } = state;
  return { moves, progress, score, energy, rune, streak, empowered, status, goal, target, level,
    guardianUsed, refunds };
}

export function hudDelta(before, after) {
  return { progress: after.progress - before.progress, score: after.score - before.score,
    energy: after.energy - before.energy, moves: after.moves - before.moves,
    empowered: after.empowered - before.empowered };
}
