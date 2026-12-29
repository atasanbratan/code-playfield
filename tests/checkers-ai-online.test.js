import { test } from "node:test";
import assert from "node:assert/strict";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import { captureFrame } from "../games/checkers-ai/src/archive-codec.js";
import { acceptMove, canSelect, currentPosition, readPosition } from "../games/checkers-ai/src/online/protocol.js";

function fixture(variant) {
  engine.setVariant(variant);
  const board = engine.startBoard();
  return {
    variant, board, human: 1 - board.turn, online: true, connected: true, moves: engine.legalMoves(board),
    record: { frames: [captureFrame({ board, result: "ongoing" })] }
  };
}

for (const variant of ["english", "russian"]) {
  test(variant + " only the opponent on turn can submit a legal, current move", () => {
    const game = fixture(variant);
    const move = game.moves[0];
    const input = { round: 4, index: 0, path: move.path, captures: [30], promo: true };
    assert.equal(canSelect(game), false);
    assert.equal(acceptMove(game, 4, input), move);
    for (const patch of [{ index: 1 }, { round: 2 }, { path: [30, 31] }, { path: "bad" }]) {
      assert.equal(acceptMove(game, 4, { ...input, ...patch }), undefined);
    }
    for (const patch of [{ busy: true }, { finished: true }, { connected: false }, { online: false }]) {
      assert.equal(acceptMove({ ...game, ...patch }, 4, input), undefined);
    }
    game.board = engine.applyMove(game.board, move);
    assert.equal(acceptMove(game, 4, input), undefined);
    assert.equal(canSelect(game), true);
    assert.equal(canSelect({ ...game, watching: true }), false);
    assert.equal(canSelect({ ...game, connected: false }), false);
  });

  test(variant + " snapshot is the committed turn and preserves typed board state", () => {
    const game = fixture(variant);
    const last = game.moves[0];
    const before = currentPosition(game);
    game.board = engine.applyMove(game.board, last);
    assert.deepEqual(currentPosition(game), before);
    game.record.frames.push(captureFrame({ board: game.board, last, result: "ongoing" }));
    const packet = JSON.parse(JSON.stringify({ ...currentPosition(game), round: 1 }));
    const snapshot = readPosition(packet);
    assert.deepEqual(snapshot.board, game.board);
    assert.equal(snapshot.index, 1);
    assert.deepEqual(snapshot.last.path, last.path);
    for (const patch of [{ last: null }, { board: {} }, { host: 9 }, { variant: "other" }, { round: -1 }]) {
      assert.equal(readPosition({ ...packet, ...patch }), undefined);
    }
    game.playback = { index: 0 };
    game.snapshot = { board: engine.startBoard(), result: "ongoing" };
    assert.deepEqual(currentPosition(game), before);
  });
}

test("partial multi-jumps cannot commit and shared destinations are unambiguous", () => {
  const game = fixture("russian");
  game.moves = [{ path: [5, 14, 23] }, { path: [5, 12, 23] }];
  const submit = path => acceptMove(game, 3, { round: 3, index: 0, path });
  assert.equal(submit([5, 14]), undefined);
  assert.equal(submit([5, 23]), undefined);
  assert.equal(submit([5, 12, 23]), game.moves[1]);
});

test("spectator packets only include public display names and board details", () => {
  const game = { ...fixture("english"), hostName: "  Sam ", guestName: "Alex", secret: "private" };
  const state = currentPosition(game);
  assert.equal(state.hostName, "Sam");
  assert.equal(state.guestName, "Alex");
  assert.ok(!("secret" in state));
  const invalid = readPosition({ ...state, round: 1, hostName: {}, guestName: "a".repeat(80) });
  assert.equal(invalid.hostName, "");
  assert.equal(invalid.guestName.length, 20);
});
