import { $ } from "./locale.js";
import { createEngine } from "./worker-client.js";
import { matchingMove,nextHops } from "./move-path.js";
import { draw } from "./board.js";
import { cue } from "./audio.js";
import { animateMove,finishMotion,settled } from "./motion.js";
import { describeMotion } from "./turn-motion.js";
import { restoreLanguage,changeLanguage,showStatus } from "./presentation.js";

let game,engine,serial=0,enabled=true;
const sound=name=>{if(enabled)cue(name);};
function render(){draw(game,select);showStatus(game,game.status);}
function status(key){showStatus(game,key);}
restoreLanguage();
$("language").onchange=()=>{changeLanguage();render();};
$("sound").onclick=()=>{
  enabled=!enabled;
  $("sound").textContent=enabled?"\u266A":"\u00D7";
  $("sound").setAttribute("aria-pressed",String(enabled));
};
async function start(){
  const token=++serial;
  finishMotion();
  engine?.close();
  engine=createEngine();
  const variant=$("rules").value;
  game={variant,human:variant==="russian"?1:0,prefix:[],moves:[],busy:true,status:"load"};
  status("load");
  for(const id of ["depth","nodes","time"]) $(id).textContent="\u2014";
  try {
    await engine.call("variant",{name:variant});
    if(token!==serial)return;
    const board=await engine.call("start");
    if(token!==serial)return;
    game.board=board;await refresh(token);
  }catch {if(token===serial)status("error");}
}
async function refresh(token){
  const moves=await engine.call("moves",{board:game.board});
  if(token!==serial)return;
  game.moves=moves;
  const result=await engine.call("result",{board:game.board});
  if(token!==serial)return;
  if(result!=="ongoing"){
    const humanName=game.human===0?"black":"white";
    game.status=result==="draw"?"draw":result===humanName?"won":"lost";
    game.busy=true;render();return;
  }
  if(game.board.turn!==game.human){await bot(token);return;}
  game.busy=false;
  game.status=moves.some(m=>m.captures.length)?"capture":"turn";
  render();
}
async function select(s){
  if(game.busy)return;
  if(game.prefix.length&&nextHops(game.moves,game.prefix).includes(s)){
    finishMotion();
    game.prefix.push(s);
    const move=matchingMove(game.moves,game.prefix);
    const chosen=move??game.moves.find(m=>game.prefix.every((square,i)=>m.path[i]===square));
    const motion=describeMotion(game,chosen,game.prefix.slice(-2));
    if(move){await apply(move,serial,motion);return;}
    game.status="continue";render();
    animateMove(motion);sound("capture");return;
  }
  if(game.prefix.length<2){
    finishMotion();
    game.prefix=game.moves.some(m=>m.from===s)?[s]:[];
    if(game.prefix.length)sound("select");
    render();
  }
}
async function apply(move,token,motion=describeMotion(game,move,move.path)){
  game.busy=true;game.prefix=[];
  try{
    const board=await engine.call("apply",{board:game.board,move});
    if(token!==serial)return;
    game.board=board;game.last=move;
    render();animateMove(motion);
    sound(motion.promoted?"promotion":motion.captures.length?"capture":"move");
    await refresh(token);
  }catch{if(token===serial)status("error");}
}
async function bot(token){
  game.busy=true;game.status="thinking";render();
  const skill=Number($("skill").value);
  const info=await engine.call("best",{board:game.board,opts:{skillLevel:skill,maxDepth:24,maxTimeMs:150+skill*55}});
  await settled();
  if(token!==serial)return;
  $("depth").textContent=info.depth;
  $("nodes").textContent=info.nodes.toLocaleString();
  $("time").textContent=Math.round(info.elapsed??0)+" ms";
  await apply(info.move,token);
}
$("restart").onclick=start;
$("rules").onchange=start;
await start();
