import {test} from "node:test";
import assert from "node:assert/strict";
import {score,loopSeconds} from "../games/checkers-ai/src/music-score.js";
import {renderMusic,sampleRate} from "../games/checkers-ai/src/music-render.js";
import {createMusic} from "../games/checkers-ai/src/music.js";
import {announceResult,resultCue} from "../games/checkers-ai/src/result-feedback.js";

test("original score fills 16 bars with a continuous quiet chiptune loop",()=>{
  const events=score();
  assert.equal(loopSeconds,40);
  assert.equal(new Set(events.map(e=>e.voice)).size,6);
  assert.ok(events.every(e=>e.at>=0&&e.at+e.length<=loopSeconds));
  const pcm=renderMusic();
  assert.equal(pcm.length,40*sampleRate);
  assert.equal(pcm[0],0);assert.equal(Math.abs(pcm.at(-1)),0);
  let peak=0,minRms=1;
  for(let start=0;start<pcm.length;start+=sampleRate/2){
    let energy=0;
    for(let i=start;i<Math.min(pcm.length,start+sampleRate/2);i++){
      peak=Math.max(peak,Math.abs(pcm[i]));
      energy+=pcm[i]**2;
    }
    minRms=Math.min(minRms,Math.sqrt(energy/(sampleRate/2)));
  }
  console.log({peak,minHalfSecondRms:minRms,events:events.length});
  assert.ok(peak>.06&&peak<.066);
  assert.ok(minRms>.002);
});
function mockAudio(){
  let renders=0,sources=0,active=0,offsets=[];
  const audio={
    currentTime:0,destination:{},
    resume:async()=>{},
    createBuffer:(_,length,rate)=>({duration:length/rate,copyToChannel(){}}),
    createGain:()=>({gain:{setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}}),
    createBufferSource:()=>{
      sources++;
      const source={connect:node=>node,disconnect(){},start(_,offset){
        assert.equal(source.loop,true);active++;offsets.push(offset);
      },stop(){active--;}};
      return source;
    }
  };
  const music=createMusic(()=>audio,()=>{renders++;return new Float32Array(2*sampleRate);});
  return {audio,music,report:()=>({renders,sources,active,offsets})};
}
test("loop resumes from its paused phase without duplicate voices or rendered buffers",async()=>{
  const {audio,music,report}=mockAudio();
  await Promise.all([music.start(),music.start(),music.start()]);
  audio.currentTime=1.5;
  music.stop();music.stop();
  await music.start();
  assert.deepEqual(report(),{renders:1,sources:2,active:1,offsets:[0,1.5]});
  music.stop();
  assert.equal(report().active,0);
});
test("a rapid stop invalidates pending activation",async()=>{
  const {audio,music,report}=mockAudio();
  let resolve;
  audio.resume=()=>new Promise(done=>{resolve=done;});
  const pending=music.start();
  music.stop();resolve();
  await pending;
  assert.equal(report().sources,0);
});
test("result feedback occurs exactly once after the final animation",async()=>{
  const heard=[],game={finished:true,status:"lost"};
  let done;
  const wait=()=>new Promise(resolve=>{done=resolve;});
  const pending=announceResult(game,()=>true,cue=>heard.push(cue),wait);
  await announceResult(game,()=>true,cue=>heard.push(cue),wait);
  assert.deepEqual(heard,[]);
  done();await pending;
  assert.deepEqual(heard,["loss"]);
  await announceResult({finished:true,status:"won"},()=>false,cue=>heard.push(cue),async()=>{});
  assert.deepEqual(heard,["loss"]);
  assert.equal(resultCue("whiteWon"),"win");
  assert.equal(resultCue("blackWon"),"win");
  assert.equal(resultCue("draw"),"draw");
});
