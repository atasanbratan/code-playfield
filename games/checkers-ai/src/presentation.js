import { $,t,localize } from "./locale.js";
import { captureHops } from "./capture-focus.js";
import { showPlayerHud } from "./player-hud.js";
export function restoreLanguage(){
  let saved="en";
  try {saved=localStorage.getItem("checkers-language");} catch {}
  localize(saved==="ru"?"ru":"en");
  syncLanguage();
}
function syncLanguage(){
  for(const button of $("language").querySelectorAll("[data-lang]")){
    button.setAttribute("aria-pressed",String(button.dataset.lang===document.documentElement.lang));
  }
}
export function bindLanguage(onChange){
  $("language").onclick=event=>{
    const lang=event.target.closest("[data-lang]")?.dataset.lang;
    if(!lang||lang===document.documentElement.lang)return;
    try {localStorage.setItem("checkers-language",lang);} catch {}
    localize(lang);
    syncLanguage();
    onChange();
  };
}
export function matchLabel(game,key){
  if(game.mode!=="local"||!game.board)return t(game.skill===1&&key==="thinking"?"practiceThinking":key);
  const side=game.board.turn===0?"black":"white";
  return t(key==="turn"?side+"Turn":key==="capture"?side+"Capture":key);
}
export function cellName(n){
  const row=Math.floor(n/4),col=(n%4)*2+(row%2===0?1:0);
  return String.fromCharCode(97+col)+(8-row);
}
function ruleNote(game,key){
  const hops=game.busy||!["capture","continue"].includes(key)?[]:captureHops(game.moves,game.prefix);
  if(!hops.length)return t(game.variant==="russian"?"ruRules":"enRules");
  const directions=hops.slice(0,3).map(({from,to})=>cellName(from)+" → "+cellName(to));
  return t("captureRoute")+": "+directions.join(" / ")+(hops.length>3?" +"+(hops.length-3):"");
}
export function showStatus(game,key){
  game.status=key;
  const status=$("status"),label=matchLabel(game,key);
  if(status.textContent!==label){
    status.textContent=label;
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
      status.animate?.([{opacity:.4,transform:"translateY(2px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:180,easing:"ease-out"});
    }
  }
  $("rule-note").textContent=ruleNote(game,key);
  $("board").dataset.turn=key==="thinking"?"bot":["turn","capture","continue"].includes(key)?"human":"none";
  const local=game.mode==="local";
  $("match-mode").textContent=t(local?"local":"versusAI");
  $("match-rule").textContent=t(game.variant)+(local?"":" · "+game.skill+"/10");
  $("search-stats").hidden=local||game.finished;
  $("depth").textContent=game.info?.depth??"-";
  $("nodes").textContent=game.info?.nodes?.toLocaleString()??"-";
  $("time").textContent=game.info?Math.round(game.info.elapsed??0)+" ms":"-";
  $("rule-note").hidden=Boolean(game.finished);
  $("restart").textContent=t("restart");
  $("restart").hidden=Boolean(game.finished);
  $("result-actions").hidden=!game.finished;
  $("match").dataset.result=game.finished?key:"";
  showPlayerHud(game);
}
