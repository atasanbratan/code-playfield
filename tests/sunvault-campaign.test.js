import { test } from "node:test";
import assert from "node:assert/strict";
import { levels } from "../games/sunvault/src/model/levels.js";
import { newGame, playMove } from "../games/sunvault/src/model/game.js";
import { legalMoves, matches } from "../games/sunvault/src/model/matches.js";
import { activateEclipse } from "../games/sunvault/src/model/magic.js";

// Witness routes use the default seed, ordinary swaps, and earned Eclipse charges.
const routes = [
  [[59,60],[34,35],[34,35],[37,45]],
  [[40,41],[53,61],[45,53],[9,17],[34,42],[3,4]],
  [[52,53],[46,47],[52,60],[34,42],[15,23],[28,36]],
  [[50,51],[57,58],[18,26],[21,29]],
  [[30,38],[47,55],[37,45],[33,34],[54,55],[45,46]],
  [[33,41],[24,32],[44,45],[35,36],[22,30],[22,30],[16,24],[6,14],[15,23],[25,33],[26,27]],
  [[20,21],[51,52],[10,18],[27,28],[56,57],[34,42],[18,19],[14,15]],
  [[47,55],[6,14],[5,13],[61,62],[33,41],[40,41],[24,25],[44,52],[29,30]],
  [[16,24],[20,28],[22,23],[1,9],[2,61],[57,58],[14,22]],
  [[61,62],[11,61],[23,31],[18,26],[57,58]],
  [[53,54],[24,32],[45,53],[44,45],[53,54],[36,37],[44,52]],
  [[24,39],[1,2],[35,43],[6,7],[29,37],[27,35],[19,20],[27,35],[53,61],[10,11],[21,22],[3,11],[43,44]],
  [[22,23],[9,10],[11,12],[28,36],[48,49],[45,46],[54,55]],
  [[51,59],[1,2],[2,3],[4,5],[4,5],[11,12],[19,20],[11,19]],
  [[3,60],[5,13],[3,60],[5,13],[37,45],[11,12],[20,21]],
  [[40,41],[25,33],[57,58],[48,49],[16,24],[24,32]],
  [[28,29],[4,59],[20,28],[34,35],[5,13],[17,25],[20,21],[50,58],[29,30],[29,30],[2,61]],
  [[27,28],[50,51],[30,38],[32,33],[22,30],[0,1],[34,35],[36,44],[28,36]],
  [[2,61],[2,61],[1,9],[53,54],[37,45],[37,38],[28,36],[25,33],[30,38]],
  [[0,8],[2,61],[1,2],[9,17],[2,59],[56,57],[17,18],[11,19],[34,35],[6,7]]
];

test("all thirty chamber IDs are unique and ordered", () => {
  assert.deepEqual(levels.map(l => l.id), Array.from({ length: 30 }, (_, i) => i + 1));
});

test("the twenty expansion chambers have stable openings and legal multistep wins", () => {
  for (const level of levels.slice(10)) {
    const game = newGame(level.id);
    const moves = legalMoves(game.board);
    assert.equal(game.board.length, 64);
    assert.equal(matches(game.board).length, 0);
    assert.ok(moves.length > 0);
    for (const pair of moves) {
      const trial = structuredClone(game);
      playMove(trial, ...pair);
      assert.notEqual(trial.status, "won", `Chamber ${level.id} cannot finish in one move`);
    }
    const route = routes[level.id - 11];
    assert.ok(route.length >= 4);
    for (const pair of route) {
      if (game.energy === 100) activateEclipse(game);
      assert.ok(playMove(game, ...pair), `Chamber ${level.id} swap ${pair}`);
      assert.equal(matches(game.board).length, 0);
      assert.ok(game.board.every(Boolean));
    }
    assert.equal(game.status, "won", level.name);
    assert.ok(game.progress >= game.target);
    assert.ok(game.moves >= 2);
  }
});
