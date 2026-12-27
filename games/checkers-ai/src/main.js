import { $ } from "./locale.js";
import { createEngine } from "./worker-client.js";
import { matchingMove,nextHops } from "./move-path.js";
import { draw } from "./board.js";
import { cue } from "./audio.js";
import { animateMove,finishMotion,settled } from "./motion.js";
import { describeMotion } from "./turn-motion.js";
import { restoreLanguage,changeLanguage,showStatus } from "./presentation.js";
import { settings,isHome,showHome,refreshMenu,setupMenu } from "./menu.js";
import { nextTurn } from "./session.js";

let game,engine,serial=0;
const sound=name=>{if(settings.sound&&!isHome())cue(name);};
function render(){
  if(game){draw(game,select);showStatus(game,game.status);}
  if(isHome())refreshMenu(game);
}
function fail(token){if(token===serial){game.failed=true;game.busy=true;game.status="error";render();}}
restoreLanguage();
$("language").onchange=()=>{changeLanguage();render();refreshMenu(game);};
async function start(config){
  const token=++serial;
  finishMotion();engine?.close();engine=createEngine();
  game={...config,prefix:[],moves:[],busy:true,status:"load"};
  $("board").replaceChildren();
  render();
  for(const id of ["depth","nodes","time"]) $(id).textContent="—";
  try {
    await engine.call("variant",{name:game.variant});
    if(token!==serial)return;
    const board=await engine.call("start");
    if(token!==serial)return;
    game.board=board;await refresh(token);
  }catch{fail(token);}
}
async function refresh(token){
  const moves=await engine.call("moves",{board:game.board});
  if(token!==serial)return;
  game.moves=moves;
  const result=await engine.call("result",{board:game.board});
  if(token!==serial)return;
  const decision=nextTurn(game,result,isHome());
  Object.assign(game,decision);
  render();
  if(decision.search)await bot(token);
}
async function select(s){
  if(!game||game.busy||isHome())return;
  if(game.prefix.length&&nextHops(game.moves,game.prefix).includes(s)){
    finishMotion();game.prefix.push(s);
    const move=matchingMove(game.moves,game.prefix);
    const chosen=move??game.moves.find(m=>game.prefix.every((square,i)=>m.path[i]===square));
    const motion=describeMotion(game,chosen,game.prefix.slice(-2));
    if(move){await apply(move,serial,motion);return;}
    game.status="continue";render();
    animateMove(motion);sound("capture");return;
  }
  if(game.prefix.length<2){
    finishMotion();game.prefix=game.moves.some(m=>m.from===s)?[s]:[];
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
    render();
    if(!isHome())animateMove(motion);
    sound(motion.promoted?"promotion":motion.captures.length?"capture":"move");
    await refresh(token);
  }catch{fail(token);}
}
async function bot(token){
  game.busy=true;game.waitingBot=false;game.status="thinking";render();
  const skill=game.skill;
  try{
    const info=await engine.call("best",{board:game.board,opts:{skillLevel:skill,maxDepth:24,maxTimeMs:150+skill*55}});
    await settled();
    if(token!==serial)return;
    $("depth").textContent=info.depth;
    $("nodes").textContent=info.nodes.toLocaleString();
    $("time").textContent=Math.round(info.elapsed??0)+" ms";
    await apply(info.move,token);
  }catch{fail(token);}
}
function menu(){
  finishMotion();
  showHome(game);
}
function resume(){
  render();
  if(game?.waitingBot)void bot(serial);
}
$("restart").onclick=()=>{if(game)start({mode:game.mode,variant:game.variant,skill:game.skill,human:game.human});};
setupMenu({start,resume,menu});
