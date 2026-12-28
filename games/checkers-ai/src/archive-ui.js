import { $,t } from "./locale.js";
import { archive } from "./archive.js";

let page=0,openReplay;
const perPage=3;
const sideLabel=side=>t(side==="ongoing"?"incomplete":side==="draw"?"draw":side+"Won");
const element=(tag,text,className)=>{
  const node=document.createElement(tag);
  node.textContent=text;
  if(className)node.className=className;
  return node;
};
function modeLabel(config){
  if(config.mode==="spectator")return t("spectator")+" / "+config.blackSkill+" : "+config.whiteSkill;
  if(config.mode==="local")return t("local");
  return t("versusAI")+" / "+config.skill;
}
function card(record){
  const article=element("article","","archive-card");
  const details=element("div","","archive-details");
  details.append(element("strong",modeLabel(record.config)+" · "+t(record.config.variant)));
  const timestamp=new Date(record.updated).toLocaleString(document.documentElement.lang,
    {dateStyle:"short",timeStyle:"short"});
  details.append(element("small",timestamp+" · "+t("moveNumber")+" "+(record.frames.length-1)));
  details.append(element("span",sideLabel(record.frames.at(-1).result),"archive-result"));
  const button=element("button",t("replay"),"archive-open");
  button.type="button";
  button.onclick=()=>openReplay(record);
  article.append(details,button);
  return article;
}
export function refreshArchive(){
  const records=archive.list(),pages=Math.max(1,Math.ceil(records.length/perPage));
  page=Math.min(page,pages-1);
  $("archive-button").textContent=t("savedGames")+" ("+records.length+")";
  $("archive").setAttribute("aria-label",t("savedGames"));
  $("archive-list").replaceChildren(...records.slice(page*perPage,(page+1)*perPage).map(card));
  $("archive-empty").hidden=records.length!==0;
  $("archive-pages").hidden=pages===1;
  $("archive-page").textContent=(page+1)+" / "+pages;
  $("archive-prev").disabled=page===0;
  $("archive-next").disabled=page===pages-1;
  showArchiveWarning();
}
export function showArchiveWarning(){
  $("archive-warning").hidden=!archive.failed();
}
export function setupArchive(replay){
  openReplay=replay;
  $("archive-button").onclick=()=>{
    page=0;
    $("home").hidden=true;
    $("archive").hidden=false;
    $("hub").hidden=true;
    $("back-menu").hidden=false;
    refreshArchive();
  };
  $("archive-prev").onclick=()=>{page--;refreshArchive();};
  $("archive-next").onclick=()=>{page++;refreshArchive();};
}
