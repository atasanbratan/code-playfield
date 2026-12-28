import { $ } from "./locale.js";
import { createEngine } from "./worker-client.js";
import { matchingMove,nextHops } from "./move-path.js";
import { draw } from "./board.js";
import { cue } from "./audio.js";
import { animateMove,finishMotion,settled } from "./motion.js";
import { describeMotion } from "./turn-motion.js";
import { restoreLanguage,bindLanguage,showStatus } from "./presentation.js";
import { settings,isHome,showHome,refreshMenu,setupMenu,showMatch } from "./menu.js";
import { nextTurn } from "./session.js";
import { chooseBotMove } from "./bot-move.js";
import { announceResult } from "./result-feedback.js";
import { createSpectator } from "./spectator.js";
import { bindSpectatorControls,showSpectator } from "./spectator-ui.js";
import { archive } from "./archive.js";
import { restoreFrame } from "./archive-codec.js";
import { showArchiveWarning } from "./archive-ui.js";
import { mandatoryPrefix,captureHops,landingSources } from "./capture-focus.js";

let game,engine,spectator,serial=0;
const sound=name=>{if(settings.sound&&!isHome()&&!document.hidden)cue(name);};
function render(){
  if(game){draw(game,select);showStatus(game,game.status);showSpectator(game);}
  if(isHome())refreshMenu(game);
  showArchiveWarning();
}
function fail(token){if(token===serial){game.failed=true;game.busy=true;game.status="error";render();}}
function closeMatch(){
  ++serial;
  spectator?.close();spectator=null;finishMotion();engine?.close();engine=null;
}
restoreLanguage();
bindLanguage(()=>{render();refreshMenu(game);});
async function start(config,record=null){
  closeMatch();
  const token=serial;
  engine=createEngine();
  game={...config,prefix:[],moves:[],busy:true,status:"load",record};
  $("board").replaceChildren();
  render();
  try {
    await engine.call("variant",{name:game.variant});
    if(token!==serial)return;
    const restored=record?restoreFrame(record.frames.at(-1)):null;
    const board=restored?.board??await engine.call("start");
    if(token!==serial)return;
    game.board=board;
    game.last=restored?.last;
    game.info=restored?.info;
    game.record=record??archive.begin(config,{board,result:"ongoing"});
    if(game.mode==="spectator"){
      spectator=createSpectator(game,engine,render,sound,()=>fail(token),{
        history:game.record.frames.map(restoreFrame),fromEnd:true,autoPlay:!isHome(),
        onAppend:frame=>archive.append(game.record,frame)
      });
    }else await refresh(token);
  }catch{fail(token);}
}
function replay(record){
  closeMatch();
  game={...record.config,replay:true,prefix:[],moves:[],busy:true,status:"paused",
    board:restoreFrame(record.frames[0]).board};
  showMatch();
  spectator=createSpectator(game,null,render,sound,()=>fail(serial),{
    history:record.frames.map(restoreFrame)
  });
}
async function refresh(token,save=false){
  const moves=await engine.call("moves",{board:game.board});
  if(token!==serial)return;
  game.moves=moves;
  const result=await engine.call("result",{board:game.board});
  if(token!==serial)return;
  if(save)archive.append(game.record,{board:game.board,last:game.last,info:game.info,result});
  const decision=nextTurn(game,result,isHome());
  Object.assign(game,decision);
  game.prefix=mandatoryPrefix(moves,decision.busy);
  render();
  void announceResult(game,()=>token===serial,sound);
  if(decision.search)await bot(token);
}
async function select(s){
  if(!game||game.busy||isHome())return;
  if(!game.prefix.length){
    const sources=landingSources(captureHops(game.moves),s);
    if(sources.length===1)game.prefix=sources;
  }
  if(game.prefix.length&&nextHops(game.moves,game.prefix).includes(s)){
    finishMotion();game.prefix.push(s);
    const move=matchingMove(game.moves,game.prefix);
    const chosen=move??game.moves.find(m=>game.prefix.every((square,i)=>m.path[i]===square));
    const motion=describeMotion(game,chosen,game.prefix.slice(-2));
    if(move){await apply(move,serial,motion);return;}
    game.status="continue";render();
    animateMove(motion,sound);return;
  }
  if(game.prefix.length<2){
    finishMotion();
    const valid=game.moves.some(m=>m.from===s);
    game.prefix=valid?[s]:mandatoryPrefix(game.moves);
    if(valid)sound("select");
    render();
  }
}
async function apply(move,token,motion=describeMotion(game,move,move.path),info){
  game.busy=true;game.prefix=[];
  try{
    const board=await engine.call("apply",{board:game.board,move});
    if(token!==serial)return;
    game.board=board;game.last=move;game.info=info;
    render();
    if(!isHome())animateMove(motion,sound);
    await refresh(token,true);
  }catch{fail(token);}
}
async function bot(token){
  game.busy=true;game.waitingBot=false;game.status="thinking";render();
  try{
    const info=await chooseBotMove(engine,game);
    await settled();
    if(token!==serial)return;
    await apply(info.move,token,undefined,info);
  }catch{fail(token);}
}
function menu(){
  if(game?.replay){closeMatch();game=null;}
  else {spectator?.pause();finishMotion();}
  showHome(game);
}
function resume(){
  const record=archive.active();
  if(!record){showHome(game);return;}
  if(record.frames.at(-1).result!=="ongoing"){replay(record);return;}
  if(!game||game.replay||game.failed||game.record?.id!==record.id){
    void start(record.config,record);return;
  }
  render();
  if(spectator)spectator.resume();
  else if(game.waitingBot)void bot(serial);
}
$("restart").onclick=()=>{
  if(game?.replay){spectator.first();return;}
  if(game){
    const {mode,variant,skill,human,blackSkill,whiteSkill}=game;
    start({mode,variant,skill,human,blackSkill,whiteSkill});
  }
};
bindSpectatorControls(()=>spectator);
document.addEventListener("visibilitychange",()=>{if(document.hidden)spectator?.pause();});
setupMenu({start,resume,menu,replay});
