import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, playMove } from "../games/sunvault/src/model/game.js";
import { chargeRune } from "../games/sunvault/src/model/magic.js";
import { creations } from "../games/sunvault/src/model/specials.js";
import { reshuffle } from "../games/sunvault/src/model/gravity.js";
import { legalMoves, matches } from "../games/sunvault/src/model/matches.js";

test("five runes charge only once per deliberate move and activate basic/greater spells", () => {
  for (const color of ["F", "W", "L", "M", "S"]) {
    const game = newGame(1);
    assert.equal(chargeRune(game, color, 27, false).spell, "");
    assert.ok(chargeRune(game, color, 27, false).spell);
    assert.ok(chargeRune(game, color, 27, false).spell);
    assert.equal(game.streak, 3);
  }
  const game = newGame(1);
  game.target = 1000;
  const result = playMove(game, 43, 44);
  assert.ok(result.waves.length > 1);
  assert.equal(game.streak, 1);
});

test("four, five, corner and square matches create distinct usable specials", () => {
  const four = { cells: [0,1,2,3], axis: "h", value: "F" };
  assert.equal(creations([four], 0, 1).get(1), "Fh");
  assert.equal(creations([{ ...four, cells: [0,1,2,3,4] }], 0, 1).get(1), "Fp");
  const cross = [{ cells: [0,1,2], axis: "h", value: "W" },
    { cells: [1,9,17], axis: "v", value: "W" }];
  assert.equal(creations(cross, 0, 1).get(1), "Wb");
  assert.equal(creations([{ cells: [0,1,8,9], axis: "s", value: "L" }], 0, 1).get(1), "Ls");
  const game = newGame(1);
  game.board[0] = "Fp";
  game.board[1] = "Wv";
  assert.ok(playMove(game, 0, 1).fusion);
});

test("free reshuffle preserves obstacle locations, health and turn budget", () => {
  const game = newGame(10);
  const before = game.board.map(v => /^[CVP]$/.test(v) ? v : "");
  const health = game.damage.slice();
  const moves = game.moves;
  reshuffle(game);
  assert.deepEqual(game.board.map(v => /^[CVP]$/.test(v) ? v : ""), before);
  assert.deepEqual(game.damage, health);
  assert.equal(game.moves, moves);
  assert.equal(matches(game.board).length, 0);
  assert.ok(legalMoves(game.board).length);
});
