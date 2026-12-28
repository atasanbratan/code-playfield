import {test} from "node:test";
import assert from "node:assert/strict";
import {createPlayback} from "../games/checkers-ai/src/playback.js";
import {computeSpectatorTurn} from "../games/checkers-ai/src/spectator.js";
import {matchConfig} from "../games/checkers-ai/src/settings.js";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";
import {WEIGHTS_B64 as english} from "../games/checkers-ai/vendor/weights.js";
import {WEIGHTS_B64 as russian} from "../games/checkers-ai/vendor/weights-russian.js";

test("independent bot choices are normalized and retained",()=>{
  const config=matchConfig({mode:"spectator",variant:"russian",blackSkill:1,whiteSkill:10});
  assert.deepEqual(config,{mode:"spectator",variant:"russian",skill:5,human:1,blackSkill:1,whiteSkill:10});
  assert.equal(matchConfig({mode:"spectator",blackSkill:-1}).blackSkill,5);
});

test("previous and next replay exact snapshots without generating duplicate turns",async()=>{
  const frames=[];
  let calls=0;
  const player=createPlayback({id:0,result:"ongoing"},async()=>{
    const id=++calls;
    return {id,result:id===2?"black":"ongoing"};
  },(frame,state)=>frames.push({frame,state}),assert.fail);
  await player.next();
  await player.next();
  assert.equal(player.state().finished,true);
  player.previous();
  assert.equal(frames.at(-1).frame.id,1);
  assert.equal(player.state().finished,false);
  await player.next();
  assert.equal(frames.at(-1).frame.id,2);
  assert.equal(calls,2);
  player.previous();
  player.previous();
  assert.equal(player.state().index,0);
  player.setSpeed(4);
  assert.equal(player.state().speed,4);
  player.close();
});

test("pause, previous and restart cannot commit in-flight worker results",async()=>{
  let release;
  const player=createPlayback({id:0,result:"ongoing"},()=>new Promise(resolve=>{release=resolve;}),
    ()=>{},assert.fail);
  const job=player.next();
  await Promise.resolve();
  assert.equal(player.state().thinking,true);
  player.pause();
  release({id:1,result:"ongoing"});
  await job;
  assert.equal(player.state().index,0);
  assert.equal(player.state().count,0);
  const second=player.next();
  await Promise.resolve();
  player.close();
  release({id:2,result:"ongoing"});
  await second;
  assert.equal(player.state().index,0);
});

for(const [variant,weights] of [["english",english],["russian",russian]]){
  test(variant+" both selected bots generate legal alternating moves",async()=>{
    engine.setVariant(variant);
    engine.setWeights(new Uint8Array(Buffer.from(weights,"base64")));
    const skills=[];
    const worker={call(type,payload){
      if(type==="moves")return engine.legalMoves(payload.board);
      if(type==="apply")return engine.applyMove(payload.board,payload.move);
      if(type==="result")return engine.gameResult(payload.board);
      if(type==="best"){
        skills.push(payload.opts.skillLevel);
        return engine.getBestMove(payload.board,{...payload.opts,maxDepth:2,maxTimeMs:30});
      }
    }};
    let frame={board:engine.startBoard(),result:"ongoing"};
    for(let i=0;i<8;i++){
      const previous=frame.board;
      frame=await computeSpectatorTurn(worker,{blackSkill:2,whiteSkill:9},frame);
      assert.ok(engine.legalMoves(previous).some(move=>JSON.stringify(move)===JSON.stringify(frame.last)));
      assert.notEqual(frame.board.turn,previous.turn);
    }
    const first=variant==="english"?2:9,second=first===2?9:2;
    assert.deepEqual(skills,[first,second,first,second,first,second,first,second]);
  });
}
