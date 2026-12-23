import { allCells, color, special, canSwap, swap, row, column, neighbors } from "./board.js";

function runs(board, indices, axis) {
  const found = [];
  for (let start = 0; start < indices.length;) {
    const value = color(board[indices[start]]);
    let end = start + 1;
    while (value && end < indices.length && color(board[indices[end]]) === value) end++;
    if (value && end - start >= 3) found.push({ cells: indices.slice(start, end), axis, value });
    start = end;
  }
  return found;
}

export function matches(board) {
  const groups = [];
  for (let n = 0; n < 8; n++) {
    groups.push(...runs(board, allCells.filter(i => row(i) === n), "h"));
    groups.push(...runs(board, allCells.filter(i => column(i) === n), "v"));
  }
  return groups;
}

function squares(board, a, b, before) {
  const groups = [];
  for (const i of allCells) {
    if (row(i) === 7 || column(i) === 7) continue;
    const cells = [i, i + 1, i + 8, i + 9];
    const value = color(board[i]);
    if (!value || !cells.some(j => j === a || j === b)) continue;
    if (cells.every(j => color(board[j]) === value) && !cells.every(j => color(before[j]) === value)) {
      groups.push({ cells, axis: "s", value });
    }
  }
  return groups;
}

export function inspectSwap(board, a, b) {
  if (!canSwap(board, a, b)) return null;
  const next = board.slice();
  swap(next, a, b);
  const first = special(board[a]);
  const second = special(board[b]);
  const fusion = Boolean((first && second) || first === "p" || second === "p");
  if (fusion) return { board: next, groups: [], fusion, a, b };
  if (color(board[a]) === color(board[b])) return null;
  const groups = [...matches(next), ...squares(next, a, b, board)];
  if (!groups.some(group => group.cells.includes(a) || group.cells.includes(b))) return null;
  return { board: next, groups, fusion, a, b };
}

export function legalMoves(board) {
  const moves = [];
  const seen = new Set();
  function add(a, b) {
    const key = Math.min(a, b) * 64 + Math.max(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    if (inspectSwap(board, a, b)) moves.push([a, b]);
  }
  for (const a of allCells) for (const b of neighbors(a)) if (a < b) add(a, b);
  const portals = allCells.filter(i => board[i] === "P");
  if (portals.length === 2) {
    for (const a of neighbors(portals[0])) for (const b of neighbors(portals[1])) add(a, b);
  }
  return moves;
}

export function mergedGroups(groups) {
  const components = [];
  for (const group of groups) {
    const joined = components.filter(c => group.cells.some(i => c.cells.has(i)));
    const cells = new Set(group.cells);
    const runs = [group];
    for (const item of joined) {
      for (const i of item.cells) cells.add(i);
      runs.push(...item.runs);
      components.splice(components.indexOf(item), 1);
    }
    components.push({ cells, runs });
  }
  return components;
}
