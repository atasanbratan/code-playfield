import { $,t } from "./locale.js";
import { loadSettings,saveSettings,matchConfig } from "./settings.js";
import { music } from "./music.js";
import { archive } from "./archive.js";
import { refreshArchive,setupArchive } from "./archive-ui.js";
export const settings=loadSettings();
let activated=false;
function syncMusic(){
  if(activated&&!isHome()&&settings.music&&!document.hidden)void music.start();
  else music.stop();
}
export function isHome(){return $("match").hidden;}
function update(soundChanged=false){
  for(const item of document.querySelectorAll("[data-pick]")){
    item.setAttribute("aria-pressed",String(settings[item.dataset.pick]===item.dataset.value));
  }
  $("skill").value=String(settings.skill);
  $("difficulty-row").hidden=settings.mode!=="ai";
  $("bot-selects").hidden=settings.mode!=="spectator";
  $("black-skill").value=String(settings.blackSkill);
  $("white-skill").value=String(settings.whiteSkill);
  $("skill-detail").textContent=t("skillHints")[settings.skill-1];
  document.querySelector('[data-t="aiDetail"]').textContent=t(settings.skill===1?"practiceDetail":"aiDetail");
  for(const id of ["sound","menu-sound"]){
    $(id).textContent=settings.sound?"\u266A":"\u00D7";
    $(id).setAttribute("aria-pressed",String(settings.sound));
    $(id).setAttribute("aria-label",t("sound"));
  }
  for(const id of ["music","menu-music"]){
    $(id).textContent=t("music");
    $(id).setAttribute("aria-pressed",String(settings.music));
    $(id).setAttribute("aria-label",t("music"));
  }
  if(soundChanged)saveSettings(settings);
}
export function showHome(game){
  $("share-live").hidden=true;
  document.querySelector("header .brand").hidden=false;
  $("home").hidden=false;
  $("archive").hidden=true;
  $("match").hidden=true;
  $("hub").hidden=false;
  $("back-menu").hidden=true;
  refreshMenu(game);
  syncMusic();
}
export function refreshMenu(game){
  update();
  const record=archive.active();
  const resumable=Boolean(record&&record.frames.at(-1).result==="ongoing");
  $("resume").hidden=!resumable;
  $("resume-note").hidden=!resumable;
  $("resume-note").textContent=resumable?t("savedMatch")+" · "+t(record.config.variant):"";
  $("play").textContent=t(resumable?"newMatch":"play");
  refreshArchive();
}
export function showMatch(){
  $("home").hidden=true;
  $("archive").hidden=true;
  $("match").hidden=false;
  $("hub").hidden=true;
  $("back-menu").hidden=false;
  activated=true;
  syncMusic();
}
export function setupMenu(hooks){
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
  for(const [id,key] of [["black-skill","blackSkill"],["white-skill","whiteSkill"]]){
    $(id).onchange=()=>{settings[key]=Number($(id).value);saveSettings(settings);update();};
  }
  for(const id of ["sound","menu-sound"]){
    $(id).onclick=()=>{settings.sound=!settings.sound;update(true);};
  }
  for(const id of ["music","menu-music"]){
    $(id).onclick=()=>{settings.music=!settings.music;update(true);syncMusic();};
  }
  document.addEventListener("visibilitychange",syncMusic);
  window.addEventListener("pagehide",()=>music.stop());
  $("play").onclick=()=>{showMatch();hooks.start(matchConfig(settings));};
  $("resume").onclick=()=>{showMatch();hooks.resume();};
  $("back-menu").onclick=()=>hooks.menu();
  $("play-again").onclick=()=>$("restart").click();
  $("main-menu").onclick=()=>hooks.menu();
  $("change-setup").onclick=()=>{
    hooks.menu();
    if(settings.mode==="ai")$("skill").focus();
    else document.querySelector('[data-pick="mode"][aria-pressed="true"]')?.focus();
  };
  setupArchive(record=>hooks.replay(record));
  showHome();
}
