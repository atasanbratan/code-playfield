import {test} from "node:test";
import assert from "node:assert/strict";
import {captureSquares,captureHops,mandatoryPrefix,landingSources} from "../games/checkers-ai/src/capture-focus.js";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";

test("English legal capture highlights only eligible jumpers, then the continuation square",()=>{
  engine.setVariant("english");
  let board=engine.startBoard();
  assert.deepEqual(captureSquares(engine.legalMoves(board)),[]);
  const square=name=>(8-Number(name[1]))*4+Math.floor((name.charCodeAt(0)-97)/2);
  for(const [from,to] of [["c3","b4"],["f6","e5"],["b2","c3"],["e7","f6"],["c1","b2"],["e5","f4"]]){
    const move=engine.legalMoves(board).find(m=>m.from===square(from)&&m.to===square(to));
    assert.ok(move);board=engine.applyMove(board,move);
  }
  const moves=engine.legalMoves(board);
  assert.deepEqual(captureSquares(moves),[22,23]);
  assert.deepEqual(captureSquares(moves,[22]),[22,23]);
  assert.deepEqual(captureSquares(moves,[22,15]),[15]);
  assert.deepEqual(captureSquares(moves,[22,15,6]),[]);
  assert.deepEqual(captureSquares(moves,[],true),[]);
});
test("Russian flying king and backwards jump candidates follow the engine rather than heuristics",()=>{
  engine.setVariant("russian");
  const cells=new Int8Array(32);cells[29]=2;cells[22]=3;cells[10]=3;
  const moves=engine.legalMoves({cells,turn:1,quiet:0});
  assert.deepEqual(captureSquares(moves),[29]);
  assert.deepEqual(captureSquares(moves,[29,15]),[15]);
  assert.deepEqual(captureSquares(moves,[29,15],true),[]);
});
test("multiple legal capturing pieces are deduplicated while quiet moves are never given capture focus",()=>{
  const moves=[
    {from:2,captures:[5],path:[2,9]},
    {from:2,captures:[6],path:[2,11]},
    {from:17,captures:[13,5],path:[17,10,1]},
    {from:19,captures:[],path:[19,15]}
  ];
  assert.deepEqual(captureSquares(moves),[2,17]);
  assert.deepEqual(captureSquares(moves,[17,10]),[10]);
  assert.deepEqual(captureSquares(moves,[],true),[]);
});

for(const [variant,opening,origin,destination] of [
  ["english",[[20,16],[9,13]],16,9],
  ["russian",[[8,12],[21,16]],12,21]
]){
  test(variant+" mandatory single piece selects and displays its landing before input",()=>{
    engine.setVariant(variant);
    let board=engine.startBoard();
    assert.deepEqual(mandatoryPrefix(engine.legalMoves(board)),[]);
    for(const path of opening){
      const move=engine.legalMoves(board).find(m=>m.path.join(",")===path.join(","));
      assert.ok(move);
      board=engine.applyMove(board,move);
    }
    const moves=engine.legalMoves(board),prefix=mandatoryPrefix(moves);
    assert.deepEqual(prefix,[origin]);
    assert.deepEqual(captureHops(moves,prefix),[{from:origin,to:destination}]);
    assert.deepEqual(mandatoryPrefix(moves,true),[]);
    assert.deepEqual(captureHops(moves,prefix,true),[]);
  });
}
test("multiple captures guide each legal first hop without choosing a piece",()=>{
  const moves=[{from:22,captures:[18,10],path:[22,15,6]},
    {from:23,captures:[18],path:[23,14]}];
  assert.deepEqual(mandatoryPrefix(moves),[]);
  assert.deepEqual(captureHops(moves),[{from:22,to:15},{from:23,to:14}]);
  assert.deepEqual(landingSources(captureHops(moves),15),[22]);
  assert.deepEqual(captureHops(moves,[22,15]),[{from:15,to:6}]);
  const shared=[...moves,{from:24,captures:[18],path:[24,15]}];
  assert.deepEqual(landingSources(captureHops(shared),15),[22,24]);
});
