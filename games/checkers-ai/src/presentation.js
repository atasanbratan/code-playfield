import { $,t,localize } from "./locale.js";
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
  $("turn-chip").textContent=label;
  $("rule-note").textContent=t(game.variant==="russian"?"ruRules":"enRules");
  $("board").dataset.turn=key==="thinking"?"bot":["turn","capture","continue"].includes(key)?"human":"none";
  const local=game.mode==="local",practice=!local&&game.skill===1;
  $("match-mode").textContent=t(local?"local":"versusAI");
  $("match-rule").textContent=t(game.variant)+(local?"":" · "+game.skill+"/10");
  $("search-stats").hidden=local||game.finished;
  $("rule-note").hidden=Boolean(game.finished);
  $("restart").hidden=Boolean(game.finished);
  $("result-actions").hidden=!game.finished;
  $("match").dataset.result=game.finished?key:"";
  $("human-name").textContent=t(local?(game.human===0?"black":"white"):"you");
  $("rival-name").textContent=t(local?(game.human===0?"white":"black"):practice?"practiceBot":"bot");
  $("opponent-badge").textContent=local?t("localBadge"):practice?t("practiceBadge"):"NNUE";
}
