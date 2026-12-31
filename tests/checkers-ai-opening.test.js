import {test} from "node:test";
import assert from "node:assert/strict";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import {WEIGHTS_B64 as english} from "../games/checkers-ai/vendor/weights.js";
import {WEIGHTS_B64 as russian} from "../games/checkers-ai/vendor/weights-russian.js";
import {openingScores, varyOpening} from "../games/checkers-ai/src/opening.js";
import {chooseBotMove} from "../games/checkers-ai/src/bot-move.js";
import {computeSpectatorTurn} from "../games/checkers-ai/src/spectator.js";

const noNoise = () => assert.fail("Extra opening noise on a non-opening turn");
const key = move => move.path.join("-");

for (const [variant, weights] of Object.entries({english, russian})) {
  engine.setVariant(variant);
  const board = engine.startBoard();
  const moves = engine.legalMoves(board);
  const scores = openingScores[variant];
  const best = Math.max(...Object.values(scores));
  const preferred = moves.find(move => scores[key(move)] === best);
  const search = { move: preferred, nodes: 157, score: 22, depth: 8, elapsed: 42 };
  const record = { frames: [{board}] };
  const game = { board, moves, skill: 10, record, variant };

  test(variant + ": check opening scores against the shipped neural network", () => {
    engine.setVariant(variant);
    engine.setWeights(new Uint8Array(Buffer.from(weights, "base64")));
    const ratings = {};
    for (const move of moves) {
      const reply = engine.applyMove(board, move);
      const values = [8, 9, 10].map(maxDepth => {
        engine.clearTT();
        const result = engine.getBestMove(reply, {skillLevel: 10, maxTimeMs: 0, maxDepth});
        assert.equal(result.depth, maxDepth);
        return -result.score;
      });
      ratings[key(move)] = Math.round(values.reduce((a, b) => a + b) / values.length);
    }
    assert.deepEqual(ratings, scores);
  });

  test(variant + ": different safe openings with the same search; no false move score", async () => {
    const outcomes = new Set();
    for (let n = 0; n < 7; n++) {
      let i = 0;
      const random = () => (i++ === n ? 0.999 : 0);
      const pick = await chooseBotMove({call: () => search}, game, random);
      assert.ok(moves.includes(pick.move));
      assert.equal(pick.nodes, search.nodes);
      assert.ok(best - scores[key(pick.move)] <= 35);
      if (pick.move !== preferred) assert.equal(pick.score, undefined);
      outcomes.add(key(pick.move));
    }
    assert.ok(outcomes.size >= 2);
  });

  test(variant + ": replies and later positions never reroll, even when quiet resets", async () => {
    const worker = {call: () => search};
    for (const count of [2, 3, 17]) {
      const later = { ...game, record: {frames: Array(count)} };
      assert.equal(await chooseBotMove(worker, later, noNoise), search);
    }
    assert.equal(varyOpening(game, {...search, forced: true}, noNoise).move, preferred);
    const capture = {...preferred, captures: [14]};
    assert.equal(varyOpening({...game, moves: [capture, ...moves.slice(1)]}, search, noNoise), search);
  });

  test(variant + ": spectator opening is chosen from legal moves and stored for replay", async () => {
    engine.setVariant(variant);
    const worker = {call(type, input) {
      if (type === "moves") return engine.legalMoves(input.board);
      if (type === "best") return search;
      if (type === "apply") return engine.applyMove(input.board, input.move);
      return engine.gameResult(input.board);
    }};
    const config = { variant, blackSkill: 10, whiteSkill: 10, record };
    const result = await computeSpectatorTurn(worker, config, {board});
    assert.ok(moves.some(move => key(move) === key(result.last)));
    assert.deepEqual(result.board, engine.applyMove(board, result.last));
  });
}
