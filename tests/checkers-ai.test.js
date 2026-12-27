import { test } from "node:test";
import assert from "node:assert/strict";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import { WEIGHTS_B64 as english } from "../games/checkers-ai/vendor/weights.js";
import { WEIGHTS_B64 as russian } from "../games/checkers-ai/vendor/weights-russian.js";
import { nextHops,matchingMove,preview } from "../games/checkers-ai/src/move-path.js";

for (const [variant,weights,startTurn,expected] of [["english",english,0,7361],["russian",russian,1,7482]]) {
  test(variant+" original neural engine and legal bot reply",()=>{
    engine.setVariant(variant);
    engine.setWeights(new Uint8Array(Buffer.from(weights,"base64")));
    const board=engine.startBoard();
    assert.equal(board.turn,startTurn);
    assert.equal(engine.perft(board,5),expected);
    const reply=engine.getBestMove(board,{skillLevel:3,maxTimeMs:60,maxDepth:3});
    assert.ok(engine.legalMoves(board).some(m=>JSON.stringify(m)===JSON.stringify(reply.move)));
    assert.notEqual(engine.applyMove(board,reply.move).turn,board.turn);
  });
}
test("multi-jump choices retain a shared destination without ambiguity",()=>{
  const moves=[
    {path:[5,14,23],captures:[9,18]},
    {path:[5,12,23],captures:[8,17]}
  ];
  assert.deepEqual(nextHops(moves,[5]),[14,12]);
  assert.deepEqual(nextHops(moves,[5,12]),[23]);
  assert.equal(matchingMove(moves,[5,12]),undefined);
  assert.equal(matchingMove(moves,[5,12,23]),moves[1]);
});
test("preview leaves Russian captured pieces intact; English removes them",()=>{
  const cells=new Int8Array(32);cells[5]=1;cells[9]=3;
  const moves=[{path:[5,14,23],captures:[9,18]}];
  assert.equal(preview(cells,moves,[5,14],true).shown[9],3);
  assert.equal(preview(cells,moves,[5,14],false).shown[9],0);
  assert.equal(cells[5],1);
});
