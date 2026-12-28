import {test} from "node:test";
import assert from "node:assert/strict";
import {createArchive} from "../games/checkers-ai/src/archive.js";
import {restoreFrame} from "../games/checkers-ai/src/archive-codec.js";
import {createPlayback} from "../games/checkers-ai/src/playback.js";
import {matchConfig} from "../games/checkers-ai/src/settings.js";
import * as engine from "../games/checkers-ai/vendor/checkers-ai.js";

function storage(){
  const data=new Map();
  return {get length(){return data.size;},key:i=>[...data.keys()][i],
    getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
}
function fixture(store,mode="local",variant="english"){
  engine.setVariant(variant);
  const config=matchConfig({mode,variant});
  const board=engine.startBoard();
  const record=store.begin(config,{board,result:"ongoing"});
  const last=engine.legalMoves(board)[0];
  const next=engine.applyMove(board,last);
  store.append(record,{board:next,last,result:engine.gameResult(next)});
  return {record,next,last,config};
}
test("distinct matches persist, typed boards restore and active pointer survives reload",()=>{
  const disk=storage();let sequence=0;
  const a=createArchive(disk,()=>100+sequence,()=>String(++sequence));
  const first=fixture(a,"local","english");
  const second=fixture(a,"ai","russian");
  const third=fixture(a,"spectator","russian");
  const b=createArchive(disk);
  assert.equal(b.list().length,3);
  assert.equal(b.active().id,third.record.id);
  for(const expected of [first,second,third]){
    const saved=b.get(expected.record.id);
    assert.deepEqual(saved.config,expected.config);
    const frame=restoreFrame(saved.frames.at(-1));
    assert.deepEqual(frame.board,expected.next);
    assert.deepEqual(frame.last,expected.last);
    assert.ok(frame.board.cells instanceof Int8Array);
  }
});
test("records copy board and path rather than keeping mutable references",()=>{
  const a=createArchive(storage());
  const {record,next,last}=fixture(a);
  next.cells.fill(0);last.path[0]=-1;
  assert.ok(record.frames[1].board.cells.some(v=>v!==0));
  assert.ok(record.frames[1].last.path[0]>=0);
});
test("archive playback never searches, stops at incomplete end, and restores exact prior turns",async()=>{
  const disk=storage(),a=createArchive(disk);
  const {record}=fixture(a,"spectator","english");
  const b=createArchive(disk),saved=b.get(record.id),states=[];
  const history=saved.frames.map(restoreFrame);
  const player=createPlayback(history[0],null,(frame,state)=>states.push({frame,state}),assert.fail,{history});
  player.first();assert.deepEqual(states.at(-1).frame,history[0]);
  await player.next();assert.deepEqual(states.at(-1).frame,history[1]);
  assert.equal(player.state().finished,true);
  assert.equal(player.state().count,1);
  await player.next();assert.equal(player.state().index,1);
  player.previous();assert.deepEqual(states.at(-1).frame,history[0]);
  await player.next();assert.deepEqual(states.at(-1).frame,history[1]);
  player.close();
  assert.equal(b.active().id,record.id);
  assert.equal(b.get(record.id).frames.length,2);
});
test("restored live spectator continues exactly from last recorded snapshot only",async()=>{
  const disk=storage(),a=createArchive(disk),{record}=fixture(a,"spectator");
  const b=createArchive(disk),saved=b.get(record.id),history=saved.frames.map(restoreFrame);
  let calls=0;
  const compute=async frame=>{
    calls++;const last=engine.legalMoves(frame.board)[0];
    const board=engine.applyMove(frame.board,last);
    return {board,last,result:engine.gameResult(board)};
  };
  const p=createPlayback(history[0],compute,()=>{},assert.fail,{
    history,fromEnd:true,onAppend:snapshot=>b.append(saved,snapshot)
  });
  p.previous();await p.next();assert.equal(calls,0);
  await p.next();assert.equal(calls,1);
  assert.equal(createArchive(disk).get(record.id).frames.length,3);
  p.close();
});
test("storage errors keep the current recording in memory, expose an explicit warning",()=>{
  const disk=storage();
  disk.setItem=()=>{throw Error("quota");};
  const a=createArchive(disk),{record}=fixture(a);
  assert.equal(a.failed(),true);
  assert.equal(a.active(),record);
  assert.equal(a.list().length,1);
});
