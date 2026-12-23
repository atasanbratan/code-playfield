import { allCells, area, column, color, isGem, fixed, random, row } from "./board.js";
import { objectiveTarget } from "./specials.js";

export function chargeRune(state, value, center, empowered) {
  if (!value) return { cells: [], spell: "", sun: false, refund: false };
  state.streak = Math.min(4, (state.rune === value ? state.streak : 0) + (empowered ? 2 : 1));
  state.rune = value;
  if (state.streak < 2) return { cells: [], spell: "", sun: false, refund: false };
  const greater = state.streak >= 3;
  const target = objectiveTarget(state) ?? center;
  const result = { cells: [], spell: "", sun: false, refund: false };
  if (value === "F") {
    result.spell = greater ? "Greater Eye of Fire" : "Eye of Fire";
    result.cells = greater ? [...area(center, 1), ...area(target, 1)] : area(center, 1);
  } else if (value === "W") {
    result.spell = greater ? "Three Waterfalls" : "Spiral of Water";
    result.cells = allCells.filter(i => Math.abs(column(i) - column(center)) <= Number(greater));
  } else if (value === "L") {
    result.spell = greater ? "Greater Seed of Life" : "Seed of Life";
    result.cells = greater ? allCells.filter(i => state.board[i] === "V" || state.board[i] === "C")
      : area(center, 1).filter(i => fixed(state.board[i]));
    if (!result.cells.length) result.cells = area(center, 1);
  } else if (value === "M") {
    result.spell = greater ? "Greater Moon of Time" : "Moon of Time";
    result.refund = !empowered && state.refunds < 4;
    if (result.refund) state.refunds++;
    if (greater) result.cells = area(target, 1);
  } else if (value === "S") {
    result.spell = greater ? "Solar Storm" : "Solar Disc";
    result.sun = true;
    if (greater) result.cells = allCells.filter(i => color(state.board[i]) === "S" || row(i) === row(center));
  }
  if (!state.spells.includes(result.spell)) state.spells.push(result.spell);
  return result;
}

export function solarGifts(state) {
  const options = allCells.filter(i => isGem(state.board[i]) && state.board[i].length === 1);
  for (const type of ["h", "v"]) {
    if (!options.length) break;
    const index = options.splice(Math.floor(random(state) * options.length), 1)[0];
    state.board[index] += type;
  }
}

export function activateEclipse(state) {
  if (state.energy < 100 || state.empowered || state.status !== "playing") return false;
  state.energy = 0;
  state.empowered = 5;
  return true;
}
