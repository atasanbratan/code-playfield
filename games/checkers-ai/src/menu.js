import { $,t } from "./locale.js";
import { loadSettings,saveSettings,matchConfig } from "./settings.js";

export const settings=loadSettings();
let hooks;
export function isHome(){return !$("home").hidden;}
function update(soundChanged=false){
  for(const item of document.querySelectorAll("[data-pick]")){
    item.setAttribute("aria-pressed",String(settings[item.dataset.pick]===item.dataset.value));
  }
  $("skill").value=String(settings.skill);
  $("difficulty-row").hidden=settings.mode==="local";
  $("skill-detail").textContent=t("skillHints")[settings.skill-1];
  document.querySelector('[data-t="aiDetail"]').textContent=t(settings.skill===1?"practiceDetail":"aiDetail");
  for(const id of ["sound","menu-sound"]){
    $(id).textContent=settings.sound?"\u266A":"\u00D7";
    $(id).setAttribute("aria-pressed",String(settings.sound));
    $(id).setAttribute("aria-label",t("sound"));
  }
  if(soundChanged)saveSettings(settings);
}
export function showHome(game){
  $("home").hidden=false;
  $("match").hidden=true;
  $("hub").hidden=false;
  $("back-menu").hidden=true;
  refreshMenu(game);
}
export function refreshMenu(game){
  update();
  const resumable=Boolean(game?.board&&!game.finished&&!game.failed);
  $("resume").hidden=!resumable;
  $("resume-note").hidden=!resumable;
  $("resume-note").textContent=resumable?t("savedMatch")+" · "+t(game.variant):"";
  $("play").textContent=t(resumable?"newMatch":"play");
}
export function showMatch(){
  $("home").hidden=true;
  $("match").hidden=false;
  $("hub").hidden=true;
  $("back-menu").hidden=false;
}
export function setupMenu(actions){
  hooks=actions;
  for(const item of document.querySelectorAll("[data-pick]")){
    item.onclick=()=>{
      settings[item.dataset.pick]=item.dataset.value;
      saveSettings(settings);update();
    };
  }
  $("skill").onchange=()=>{
    settings.skill=Number($("skill").value);
    saveSettings(settings);update();
  };
  for(const id of ["sound","menu-sound"]){
    $(id).onclick=()=>{settings.sound=!settings.sound;update(true);};
  }
  $("play").onclick=()=>{showMatch();hooks.start(matchConfig(settings));};
  $("resume").onclick=()=>{showMatch();hooks.resume();};
  $("back-menu").onclick=()=>hooks.menu();
  showHome();
}
