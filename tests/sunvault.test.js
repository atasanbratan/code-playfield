import { test } from "node:test";
import assert from "node:assert/strict";
import { levels } from "../games/sunvault/src/model/levels.js";
import { newGame, playMove } from "../games/sunvault/src/model/game.js";
import { inspectSwap, legalMoves, matches } from "../games/sunvault/src/model/matches.js";
import { activateEclipse } from "../games/sunvault/src/model/magic.js";
import { portalDestination, fixed } from "../games/sunvault/src/model/board.js";
import { resolveWave } from "../games/sunvault/src/model/wave.js";
import { fresh, save, load, start, tally } from "../games/sunvault/src/model/progress.js";

const routes = [
  [[43,44]], [[48,56],[19,20]], [[28,36],[33,41]], [[18,19],[51,52],[19,27]],
  [[48,49],[32,33]], [[50,58],[19,20]], [[26,27],[43,51],[32,33],[21,29]],
  [[13,14],[29,30],[19,27],[48,56]], [[35,43],[20,28],[2,10],[4,59]], [[16,24],[32,40],[51,52]]
];

test("every supplied board begins stable and its example swap is legal", () => {
  for (const level of levels) {
    const state = newGame(level.id);
    assert.equal(state.board.length, 64);
    assert.equal(matches(state.board).length, 0);
    assert.ok(legalMoves(state.board).length > 0);
    assert.ok(inspectSwap(state.board, ...level.example), level.name);
  }
});

test("all 10 chambers have deterministic winning routes using actual gameplay", () => {
  const profile = fresh();
  for (const level of levels.slice(0, routes.length)) {
    assert.ok(start(profile, level.id));
    const game = profile.active;
    for (const pair of routes[level.id - 1]) {
      if (game.energy === 100) activateEclipse(game);
      assert.ok(playMove(game, ...pair));
      assert.equal(matches(game.board).length, 0);
      assert.ok(game.board.every(Boolean));
    }
    assert.equal(game.status, "won", level.name);
    assert.ok(game.progress >= game.target);
    tally(profile);
  }
  assert.equal(Object.keys(profile.wins).length, 10);
});

test("invalid swap costs nothing; equal seeds produce identical cascades", () => {
  const state = newGame(1);
  const before = structuredClone(state);
  assert.equal(playMove(state, 0, 63), null);
  assert.deepEqual(state, before);
  const a = playMove(state, ...levels[0].example);
  const b = playMove(before, ...levels[0].example);
  assert.deepEqual(a, b);
  assert.deepEqual(state, before);
});

test("portal transfer is legal only when a resulting match exists", () => {
  const game = newGame(9);
  playMove(game, 35, 43); playMove(game, 20, 28); playMove(game, 2, 10);
  assert.ok(portalDestination(game.board, 4, 59));
  const move = playMove(game, 4, 59);
  assert.equal(move.portal, true);
  assert.equal(game.board.filter(v => v === "P").length, 2);
});

test("chains are damaged once per wave; fixed portals stay in place", () => {
  const state = newGame(10);
  const chain = state.board.indexOf("C");
  const portals = state.board.map((v,i) => v === "P" ? i : -1).filter(i => i >= 0);
  resolveWave(state, [], [chain, chain - 1, chain + 1], 0, 1, false, 1);
  assert.equal(state.damage[chain], 1);
  assert.equal(state.board[chain], "C");
  resolveWave(state, [], [chain], 0, 1, true, 2);
  assert.equal(state.damage[chain], 0);
  assert.notEqual(state.board[chain], "C");
  for (const index of portals) assert.equal(state.board[index], "P");
  assert.ok(state.board.every(Boolean));
});

test("Eclipse gives five free moves without recharging; save retains exact settled state", () => {
  const profile = fresh();
  start(profile, 1);
  const game = profile.active;
  game.target = 10000;
  game.energy = 100;
  assert.ok(activateEclipse(game));
  const originalMoves = game.moves;
  for (let i = 5; i > 0; i--) {
    assert.equal(game.empowered, i);
    assert.ok(playMove(game, ...legalMoves(game.board)[0]));
    assert.equal(game.moves, originalMoves);
    assert.equal(game.energy, 0);
  }
  assert.equal(game.empowered, 0);
  let value;
  const storage = { getItem: () => value, setItem: (_, data) => { value = data; } };
  assert.ok(save(profile, storage));
  assert.deepEqual(load(storage), profile);
});
