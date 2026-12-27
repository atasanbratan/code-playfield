import {test} from "node:test";
import assert from "node:assert/strict";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import {chooseBotMove} from "../games/checkers-ai/src/bot-move.js";

const noSearch={call(){throw new Error("Practice must not search");}};
function rng(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
}
test("practice covers all legal moves uniformly with honest selection stats",async()=>{
  const moves=Array.from({length:7},(_,i)=>({from:i,path:[i,i+4]}));
  const game={skill:1,moves};
  for(let i=0;i<moves.length;i++){
    let time=0;
    const info=await chooseBotMove(noSearch,game,()=>(i+0.5)/moves.length,()=>++time);
    assert.deepEqual(info,{move:moves[i],depth:0,nodes:0,elapsed:1});
  }
  assert.equal((await chooseBotMove(noSearch,game,()=>0)).move,moves[0]);
  assert.equal((await chooseBotMove(noSearch,game,()=>1-Number.EPSILON)).move,moves.at(-1));
  const forced={path:[22,15,6],captures:[10,18]};
  assert.equal((await chooseBotMove(noSearch,{skill:1,moves:[forced]},()=>0.999)).move,forced);
  await assert.rejects(chooseBotMove(noSearch,{skill:1,moves:[]}),/No legal/);
});
test("levels 2-10 keep the original neural search path and exact budgets",async()=>{
  for(let skill=2;skill<=10;skill++){
    const board={};const expected={move:{},nodes:42};
    const mock={call(type,payload){
      assert.equal(type,"best");
      assert.deepEqual(payload,{board,opts:{skillLevel:skill,maxDepth:24,maxTimeMs:150+skill*55}});
      return expected;
    }};
    assert.equal(await chooseBotMove(mock,{skill,board}),expected);
  }
});
test("practice obeys actual mandatory capture chains",async()=>{
  engine.setVariant("russian");
  const cells=new Int8Array(32);cells[24]=1;cells[21]=3;cells[13]=3;
  const board={cells,turn:1,quiet:0};
  const moves=engine.legalMoves(board);
  assert.equal(moves.length,1);
  const {move}=await chooseBotMove(noSearch,{skill:1,moves},()=>0.8);
  assert.deepEqual(move.path,[24,17,8]);
  const final=engine.applyMove(board,move);
  assert.equal(final.cells[8],1);
  assert.equal(final.cells[21]+final.cells[13],0);
});
function material(board,side){
  return board.cells.reduce((sum,v)=>sum+(!v?0:(v>=3)===(side===0)?(v%2?1:2):-(v%2?1:2)),0);
}
function heuristic(board,moves,random){
  const side=board.turn;
  const scored=moves.map(move=>{
    const next=engine.applyMove(board,move);
    const replies=engine.legalMoves(next);
    return {move,score:replies.length?Math.min(...replies.map(reply=>material(engine.applyMove(next,reply),side))):100};
  });
  const best=Math.max(...scored.map(v=>v.score));
  const candidates=scored.filter(v=>v.score===best);
  return candidates[Math.floor(random()*candidates.length)].move;
}
async function match(variant,seed,opponent){
  engine.setVariant(variant);
  let board=engine.startBoard();
  const side=seed%2,random=rng(seed),other=rng(seed+13579);
  for(let ply=0;ply<180;ply++){
    const result=engine.gameResult(board);
    if(result!=="ongoing")return result;
    const moves=engine.legalMoves(board);
    const move=board.turn===side
      ?(await chooseBotMove(noSearch,{skill:1,moves},random)).move
      :opponent(board,moves,other);
    assert.ok(moves.includes(move));
    board=engine.applyMove(board,move);
  }
  return "cap";
}
for(const variant of ["english","russian"]){
  test(variant+" practice is beatable by a simple material heuristic",async()=>{
    const results={practiceWins:0,opponentWins:0,draws:0};
    for(let seed=1;seed<=40;seed++){
      const result=await match(variant,seed,heuristic);
      const practiceSide=seed%2?"white":"black";
      if(result==="draw"||result==="cap")results.draws++;
      else results[result===practiceSide?"practiceWins":"opponentWins"]++;
    }
    console.log(variant,"practice vs material",results);
    assert.ok(results.opponentWins>=24);
  });
  test(variant+" practice balances against random legal play",async()=>{
    const results={practiceWins:0,opponentWins:0,draws:0};
    for(let seed=1;seed<=40;seed++){
      const result=await match(variant,seed,(_,moves,random)=>moves[Math.floor(random()*moves.length)]);
      const practiceSide=seed%2?"white":"black";
      if(result==="draw"||result==="cap")results.draws++;
      else results[result===practiceSide?"practiceWins":"opponentWins"]++;
    }
    console.log(variant,"practice vs random",results);
    assert.ok(results.practiceWins>=8&&results.opponentWins>=8);
  });
}
