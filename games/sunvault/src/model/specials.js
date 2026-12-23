import { allCells, area, row, column, color, special, isGem, fixed, neighbors } from "./board.js";
import { mergedGroups } from "./matches.js";

export const SPECIAL_NAMES = { h: "Horizontal ray", v: "Vertical ray", b: "Rune bomb",
  p: "Prismatic crystal", s: "Flying spirit" };

export function creations(groups, a, b) {
  const result = new Map();
  for (const component of mergedGroups(groups)) {
    const { cells, runs } = component;
    const axes = new Set(runs.map(run => run.axis));
    const longest = runs.reduce((best, run) => run.cells.length > best.cells.length ? run : best);
    let type = "";
    if (longest.cells.length >= 5 && longest.axis !== "s") type = "p";
    else if (axes.has("h") && axes.has("v")) type = "b";
    else if (longest.axis === "s") type = "s";
    else if (longest.cells.length === 4) type = longest.axis;
    if (!type) continue;
    const index = cells.has(b) ? b : cells.has(a) ? a : [...cells][Math.floor(cells.size / 2)];
    result.set(index, longest.value + type);
  }
  return result;
}
export function objectiveTarget(state) {
  const goal = state.goal;
  const targets = allCells.filter(i => goal === "any" ? isGem(state.board[i])
    : fixed(state.board[i]) ? state.board[i] === goal : color(state.board[i]) === goal);
  return targets[0] ?? allCells.find(i => isGem(state.board[i]));
}

export function effectCells(state, index, type, strong = false) {
  if (type === "p") return allCells.filter(i => color(state.board[i]) === color(state.board[index]));
  if (type === "h") return allCells.filter(i => Math.abs(row(i) - row(index)) <= Number(strong));
  if (type === "v") return allCells.filter(i => Math.abs(column(i) - column(index)) <= Number(strong));
  if (type === "b") return area(index, strong ? 2 : 1);
  if (type === "s") {
    const target = objectiveTarget(state);
    return target === undefined ? [] : strong ? area(target, 1) : [target, ...neighbors(target)];
  }
  return [];
}

export function fusionCells(state, a, b, strong) {
  const x = state.board[a], y = state.board[b];
  const first = special(x), second = special(y);
  if (first === "p" && second === "p") return allCells;
  if (first === "p" || second === "p") {
    const target = color(first === "p" ? y : x);
    return [...allCells.filter(i => color(state.board[i]) === target), a, b];
  }
  return [...new Set([a, b, ...effectCells(state, a, first, true),
    ...effectCells(state, b, second, true), ...area(b, strong ? 2 : 1)])];
}
