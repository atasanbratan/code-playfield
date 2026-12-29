import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import { WEIGHTS_B64 as russian } from "../games/checkers-ai/vendor/weights-russian.js";
import { WEIGHTS_B64 as english } from "../games/checkers-ai/vendor/weights.js";
import { mandatoryPrefix,captureHops } from "../games/checkers-ai/src/capture-focus.js";
import { matchingMove,nextHops,preview } from "../games/checkers-ai/src/move-path.js";

const square=name=>(8-Number(name[1]))*4+Math.floor((name.charCodeAt(0)-97)/2);
const path=names=>names.split(":").map(square);
function position(king,men){
  engine.setVariant("russian");
  const cells=new Int8Array(32);
  cells[square(king)]=4;
  for(const man of men)cells[square(man)]=1;
  return {cells,turn:0,quiet:0};
}
const hasPath=(moves,names)=>moves.some(m=>m.path.join(",")===path(names).join(","));

test("Russian flying king must choose the landing that continues the capture",()=>{
  const board=position("h6",["c5","f4","a7"]);
  const moves=engine.legalMoves(board);
  assert.equal(moves.length,1);
  assert.ok(hasPath(moves,"h6:e3:b6"));
  assert.deepEqual(moves[0].captures,[square("c5"),square("f4")]);
  const prefix=mandatoryPrefix(moves);
  assert.deepEqual(prefix,path("h6"));
  assert.deepEqual(captureHops(moves,prefix),[{from:square("h6"),to:square("e3")}]);
  assert.deepEqual(nextHops(moves,path("h6:e3")),[square("b6")]);
  assert.equal(matchingMove(moves,path("h6:e3")),undefined);
  assert.equal(preview(board.cells,moves,path("h6:e3"),true).shown[square("f4")],1);
  const final=engine.applyMove(board,moves[0]);
  assert.equal(final.cells[square("b6")],4);
  assert.equal(final.cells[square("c5")]+final.cells[square("f4")],0);
  assert.equal(final.cells[square("a7")],1);
});

test("Russian flying king is free to choose a landing behind the final victim",()=>{
  const moves=engine.legalMoves(position("h6",["c5","f4"]));
  assert.equal(moves.length,2);
  assert.ok(hasPath(moves,"h6:e3:b6"));
  assert.ok(hasPath(moves,"h6:e3:a7"));
  assert.ok(moves.every(m=>m.captures.length===2));
});

test("Russian capture direction stays free, even if the other direction takes more",()=>{
  const moves=engine.legalMoves(position("d4",["f2","c5","c7"]));
  assert.equal(moves.length,2);
  assert.ok(hasPath(moves,"d4:g1"));
  assert.ok(hasPath(moves,"d4:b6:d8"));
  assert.deepEqual(moves.map(m=>m.captures.length).sort(),[1,2]);
});

const net=encoded=>Buffer.from(encoded.replace(/\s+/g,""),"base64");
test("Russian retrained network matches supplied binary and English network stays unchanged",()=>{
  const bytes=net(russian);
  assert.equal(bytes.length,10670);
  assert.equal(createHash("sha256").update(bytes).digest("hex"),
    "7c4ff654808a4b39c37e8e776dd65a049a3b05cffb3537a692b1dbe3b8b19b3a");
  engine.setVariant("russian");
  engine.setWeights(bytes);
  assert.equal(engine.evaluateBoard(engine.startBoard()),-5);
  assert.equal(engine.perft(engine.startBoard(),7),190146);
  engine.setVariant("english");
  engine.setWeights(net(english));
  assert.equal(engine.evaluateBoard(engine.startBoard()),14);
  assert.equal(engine.perft(engine.startBoard(),7),179740);
});
