import { test } from "node:test";
import assert from "node:assert/strict";
import { loadSettings, saveSettings, matchConfig } from "../games/checkers-ai/src/settings.js";
import { nextTurn } from "../games/checkers-ai/src/session.js";
import { chooseBotMove } from "../games/checkers-ai/src/bot-move.js";
import { captureFrame, decodeRecord } from "../games/checkers-ai/src/archive-codec.js";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";

for (const [variant, opener] of [["russian", 1], ["english", 0]]) {
  for (const [side, human] of [["white", 1], ["black", 0]]) {
    test(variant + " as " + side + ": correct opener, reply, archive and winner", async () => {
      engine.setVariant(variant);
      const config = matchConfig({ variant, side, skill: 1 });
      assert.equal(config.human, human);
      const board = engine.startBoard();
      const moves = engine.legalMoves(board);
      const game = { ...config, board, moves };
      assert.equal(board.turn, opener);
      assert.ok(moves.length > 0);
      assert.ok(moves.every(move => board.cells[move.from] === (opener === 1 ? 1 : 3)));
      const decision = nextTurn(game, "ongoing", false);
      assert.equal(decision.busy, human !== opener);
      assert.equal(Boolean(decision.search), human !== opener);
      const first = decision.search ? (await chooseBotMove(null, game, () => 0)).move : moves[0];
      const next = engine.applyMove(board, first);
      const record = {
        version: 1, id: "example", created: 1, updated: 2, config,
        frames: [
          captureFrame({ board, result: "ongoing" }),
          captureFrame({ board: next, last: first, result: "ongoing" })
        ]
      };
      const saved = decodeRecord(JSON.stringify(record), record.id);
      assert.deepEqual(saved.config, config);
      const restored = { ...saved.config, board: saved.frames[1].board, moves: engine.legalMoves(next) };
      assert.equal(restored.board.turn, 1 - opener);
      assert.equal(nextTurn(restored, "ongoing", false).busy, human === opener);
      assert.equal(nextTurn(restored, side, false).status, "won");
      assert.equal(nextTurn(restored, human === 1 ? "black" : "white", false).status, "lost");
    });
  }
}

test("color preference survives reload but cannot change a spectator or local match", () => {
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  saveSettings({ variant: "russian", side: "black" }, storage);
  const settings = loadSettings(storage);
  assert.equal(settings.side, "black");
  assert.equal(matchConfig(settings).human, 0);
  for (const mode of ["local", "spectator"]) {
    assert.equal(matchConfig({ ...settings, mode }).human, 1);
  }
  assert.equal(matchConfig({ variant: "russian", side: "bad" }).human, 1);
  assert.equal(matchConfig({ variant: "english" }).human, 0);
});
