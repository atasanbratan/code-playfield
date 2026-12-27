import { $,t,localize } from "./locale.js";
import { createEngine } from "./worker-client.js";
import { matchingMove,nextHops } from "./move-path.js";
import { draw } from "./board.js";
import { clickSound } from "./audio.js";
let game,engine,serial=0,enabled=true;
function render(){draw(game,select);status(game.status);}
function status(key){
  game.status=key;
  $("status").textContent=t(key);
  $("turn-chip").textContent=t(key);
  $("rule-note").textContent=t(game.variant==="russian"?"ruRules":"enRules");
}
let savedLanguage="en"; try { savedLanguage=localStorage.getItem("checkers-language"); } catch {}
localize(savedLanguage==="ru"?"ru":"en");
$("language").value=document.documentElement.lang;
$("language").onchange=()=>{
  try { localStorage.setItem("checkers-language",$("language").value); } catch {}
  localize($("language").value);render();
};
$("sound").onclick=()=>{
  enabled=!enabled;
  $("sound").textContent=enabled?"♪":"×";
  $("sound").setAttribute("aria-pressed",String(enabled));
};
async function start(){
  const token=++serial;
  engine?.close();
  engine=createEngine();
  const variant=$("rules").value;
  game={variant,human:variant==="russian"?1:0,prefix:[],moves:[],busy:true,status:"load"};
  status("load");
  for(const id of ["depth","nodes","time"]) $(id).textContent="—";
  try {
    await engine.call("variant",{name:variant});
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
    game.prefix.push(s);
    const move=matchingMove(game.moves,game.prefix);
    if(move){await apply(move,serial);return;}
    game.status="continue";render();return;
  }
  if(game.prefix.length<2){
    game.prefix=game.moves.some(m=>m.from===s)?[s]:[];render();
  }
}
async function apply(move,token){
  game.busy=true;game.prefix=[];
  try{
    const board=await engine.call("apply",{board:game.board,move});
    if(token!==serial)return;
    game.board=board;game.last=move;
    if(enabled)clickSound(move.captures.length>0);
    render();await refresh(token);
  }catch{if(token===serial)status("error");}
}
async function bot(token){
  game.busy=true;game.status="thinking";render();
  const skill=Number($("skill").value);
  const info=await engine.call("best",{board:game.board,opts:{skillLevel:skill,maxDepth:24,maxTimeMs:150+skill*55}});
  if(token!==serial)return;
  $("depth").textContent=info.depth;
  $("nodes").textContent=info.nodes.toLocaleString();
  $("time").textContent=Math.round(info.elapsed??0)+" ms";
  await apply(info.move,token);
}
$("restart").onclick=start;
$("rules").onchange=start;
await start();
