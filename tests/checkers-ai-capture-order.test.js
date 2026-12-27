import { test } from "node:test";
import assert from "node:assert/strict";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import { preview,capturesByHop } from "../games/checkers-ai/src/move-path.js";
import { describeMotion } from "../games/checkers-ai/src/turn-motion.js";

function square(name){
  return (8-Number(name[1]))*4+Math.floor((name.charCodeAt(0)-97)/2);
}
function play(board,from,to){
  const move=engine.legalMoves(board).find(m=>m.from===square(from)&&m.to===square(to));
  assert.ok(move,from+"-"+to);
  return engine.applyMove(board,move);
}
function gameFor(board,variant,prefix){
  return {board,human:variant==="russian"?1:0,variant,prefix};
}
test("English match: first e3-g5 hop removes f4, then second hop removes f6",()=>{
  engine.setVariant("english");
  let board=engine.startBoard();
  for(const [from,to] of [["c3","b4"],["f6","e5"],["b2","c3"],["e7","f6"],["c1","b2"],["e5","f4"]]){
    board=play(board,from,to);
  }
  const move=engine.legalMoves(board).find(m=>m.path.join(",")==="22,15,6");
  assert.deepEqual(move.captures,[10,18]);
  assert.deepEqual(capturesByHop(move),[18,10]);
  const first=preview(board.cells,[move],[22,15],false);
  assert.deepEqual(first.captured,[18]);
  assert.equal(first.shown[18],0);
  assert.equal(first.shown[10],board.cells[10]);
  const game=gameFor(board,"english",[22,15,6]);
  assert.deepEqual(describeMotion(game,move,[15,6]).captures,[{square:10,hop:0,value:board.cells[10]}]);
  const final=preview(board.cells,[move],move.path,false);
  const applied=engine.applyMove(board,move);
  assert.equal(final.shown[10],0);
  assert.equal(final.shown[18],0);
  assert.deepEqual(final.shown,applied.cells);
});
test("Russian flying king crosses empty tiles and fades the actual victim in order",()=>{
  engine.setVariant("russian");
  const cells=new Int8Array(32);cells[29]=2;cells[22]=3;cells[10]=3;
  const board={cells,turn:1,quiet:0};
  const move=engine.legalMoves(board).find(m=>m.path.join(",")==="29,15,1");
  assert.deepEqual(move.captures,[10,22]);
  assert.deepEqual(capturesByHop(move),[22,10]);
  const first=preview(cells,[move],[29,15],true);
  assert.deepEqual(first.captured,[22]);
  assert.equal(first.shown[22],3);
  assert.equal(first.shown[10],3);
  const game=gameFor(board,"russian",[]);
  assert.deepEqual(describeMotion(game,move,move.path).captures,[
    {square:22,hop:0,value:3},{square:10,hop:1,value:3}
  ]);
  const final=engine.applyMove(board,move);
  assert.equal(final.cells[1],2);
  assert.equal(final.cells[22]+final.cells[10],0);
});
test("Russian film replay capture pair follows the visual path, not sorted victim set",()=>{
  engine.setVariant("russian");
  const cells=new Int8Array(32);cells[24]=1;cells[21]=3;cells[13]=3;
  const board={cells,turn:1,quiet:0};
  const move=engine.legalMoves(board).find(m=>m.path.join(",")==="24,17,8");
  assert.deepEqual(move.captures,[13,21]);
  assert.deepEqual(capturesByHop(move),[21,13]);
  assert.deepEqual(preview(cells,[move],[24,17],true).captured,[21]);
  assert.deepEqual(preview(cells,[move],move.path,true).captured,[21,13]);
  const final=engine.applyMove(board,move);
  assert.equal(final.cells[8],1);
  assert.equal(final.cells[13]+final.cells[21],0);
});
test("Russian king revisits start without matching the first hop twice",()=>{
  engine.setVariant("russian");
  const cells=Int8Array.from([0,0,2,0,0,0,0,3,0,3,3,0,3,0,0,0,0,0,0,0,0,0,3,0,3,0,3,0,0,0,0,0]);
  const board={cells,turn:1,quiet:0};
  const move=engine.legalMoves(board).find(m=>m.path.join(",")==="2,20,29,11,2");
  assert.deepEqual(capturesByHop(move),[9,24,22,7]);
  const game=gameFor(board,"russian",move.path);
  assert.deepEqual(describeMotion(game,move,[11,2]).captures,[{square:7,hop:0,value:3}]);
  const final=engine.applyMove(board,move);
  assert.equal(final.cells[2],2);
  assert.ok(move.captures.every(square=>final.cells[square]===0));
});
