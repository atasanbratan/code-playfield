import { levels } from "./levels.js";
import { color, portalDestination, allCells, area } from "./board.js";
import { inspectSwap, matches, legalMoves } from "./matches.js";
import { resolveWave } from "./wave.js";
import { fusionCells } from "./specials.js";
import { chargeRune, solarGifts } from "./magic.js";
import { reshuffle } from "./gravity.js";

export function newGame(levelId, seed = 73013 + levelId * 7919) {
  const level = levels.find(item => item.id === levelId);
  const board = level.rows.join("").split("");
  return { level: levelId, seed: seed >>> 0 || 1, board, damage: board.map(v => v === "C" ? 2 : v === "V" ? 1 : 0),
    moves: level.budget, goal: level.goal, target: level.count, progress: 0, score: 0,
    rune: null, streak: 0, energy: 0, empowered: 0, refunds: 0, spells: [], status: "playing" };
}

function runeFor(plan) {
  const from = plan.groups.find(group => group.cells.includes(plan.b));
  const to = plan.groups.find(group => group.cells.includes(plan.a));
  return from?.value ?? to?.value ?? color(plan.board[plan.b]);
}

function energyFor(groups) {
  const longest = Math.max(3, ...groups.map(group => group.cells.length));
  return longest >= 5 ? 12 : longest === 4 ? 7 : 3;
}

export function playMove(state, a, b) {
  if (state.status !== "playing") return null;
  const plan = inspectSwap(state.board, a, b);
  if (!plan) return null;
  const portal = portalDestination(state.board, a, b);
  state.board = plan.board;
  const swapped = plan.board.slice();
  const empowered = state.empowered > 0;
  const last = state.empowered === 1;
  if (empowered) state.empowered--;
  else state.moves--;
  const magic = chargeRune(state, runeFor(plan), b, empowered);
  if (magic.refund) state.moves++;
  const fusion = plan.fusion;
  if (!empowered) state.energy = Math.min(100, state.energy + (fusion ? 20 : energyFor(plan.groups))
    + (magic.spell ? 10 : 0));
  let extra = [...magic.cells];
  if (fusion) {
    extra.push(...fusionCells(state, a, b, empowered));
    if (!state.spells.includes("Spell fusion")) state.spells.push("Spell fusion");
  }
  if (last) extra.push(...area(b, 2));
  const waves = [];
  let groups = plan.groups;
  for (let depth = 1; depth <= 80 && (groups.length || extra.length); depth++) {
    waves.push(resolveWave(state, groups, extra, a, b, empowered, depth));
    if (depth > 1 && !empowered) state.energy = Math.min(100, state.energy + 4);
    extra = [];
    groups = matches(state.board);
  }
  if (groups.length) reshuffle(state);
  if (magic.sun) solarGifts(state);
  let shuffled = false;
  if (state.progress >= state.target) state.status = "won";
  else if (state.moves <= 0 && !state.empowered && state.energy < 100) state.status = "lost";
  else if (!legalMoves(state.board).length) { reshuffle(state); shuffled = true; }
  return { waves, magic: magic.spell, fusion, portal, last, shuffled, empowered,
    swapped, final: state.board.slice() };
}
