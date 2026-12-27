import { $,t,localize } from "./locale.js";
export function restoreLanguage(){
  let saved="en";
  try { saved=localStorage.getItem("checkers-language"); } catch {}
  localize(saved==="ru"?"ru":"en");
  $("language").value=document.documentElement.lang;
}
export function changeLanguage(){
  try {localStorage.setItem("checkers-language",$("language").value);} catch {}
  localize($("language").value);
}
export function showStatus(game,key){
  game.status=key;
  const status=$("status");
  const label=t(key);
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
}
