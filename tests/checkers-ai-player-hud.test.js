import {test} from "node:test";
import assert from "node:assert/strict";
import {describePlayer} from "../games/checkers-ai/src/player-hud.js";
const names={hudLevel:"Lv",hudNeural:"Neural AI",hudPractice:"Practice bot",hudLocal:"Local player",
  black:"Black",white:"White",blackBot:"Black bot",whiteBot:"White bot",you:"You",
  hudAI:"AI",hudPlayer:"Player",hudThinking:"Thinking",hudTurn:"Turn",hudNext:"Next",
  hudReplay:"Replay",hudEnd:"End"};
const levels=["Beginner","Easy+","Medium","Medium+","Hard","Hard+","Expert","Expert+","Master","Maximum"];
const text=key=>key==="levels"?levels:names[key]??key;
test("Vs AI shows the active config's true difficulty regardless of board orientation",()=>{
  const game={mode:"ai",human:1,skill:5,board:{turn:0},status:"thinking"};
  assert.deepEqual(describePlayer(game,0,text),{
    name:"Neural AI",detail:"Lv 5 · Hard",chip:"Thinking",active:true
  });
  assert.deepEqual(describePlayer(game,1,text),{
    name:"You",detail:"White",chip:"Player",active:false
  });
  assert.equal(describePlayer({...game,human:0,skill:10},1,text).detail,"Lv 10 · Maximum");
});
test("spectator and archive replay use both independently saved skill levels",()=>{
  const game={mode:"spectator",human:1,blackSkill:2,whiteSkill:9,board:{turn:1},status:"paused"};
  assert.equal(describePlayer(game,0,text).detail,"Lv 2 · Easy+");
  assert.equal(describePlayer(game,1,text).detail,"Lv 9 · Master");
  assert.equal(describePlayer({...game,replay:true},1,text).chip,"Next");
  assert.equal(describePlayer({...game,replay:true},0,text).chip,"Replay");
  assert.equal(describePlayer({...game,replay:true,finished:true},1,text).chip,"End");
});
test("two-player local cards never invent an AI level",()=>{
  const game={mode:"local",skill:10,human:0,board:{turn:1},status:"turn"};
  assert.deepEqual(describePlayer(game,1,text),{
    name:"White",detail:"Local player",chip:"Turn",active:true
  });
  assert.equal(describePlayer(game,0,text).detail,"Local player");
});
