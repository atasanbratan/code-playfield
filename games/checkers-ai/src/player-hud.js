import { $,t } from "./locale.js";

export function describePlayer(game,side,translate){
  const bot=game.mode==="spectator"||game.mode==="ai"&&side!==game.human;
  const level=game.mode==="spectator"?(side===0?game.blackSkill:game.whiteSkill):game.skill;
  const color=translate(side===0?"black":"white");
  if (game.online || game.watching) {
    const active = game.board?.turn === side && !game.finished;
    const isHost = side === (game.remote ? game.host : game.human);
    const nickname = isHost ? game.hostName : game.guestName;
    const fallback = game.watching ? color : translate(side === game.human ? "you" : "opponent");
    const name = game.bots?.[side] ? translate("hudAI") : nickname || fallback;
    const detail = game.watching && name === color ? translate("live") : color;
    const chip = translate(game.finished ? "hudEnd" : active ? "hudTurn" : "hudPlayer");
    return { name, detail, chip, active };
  }
  const name=game.mode==="spectator"?translate(side===0?"blackBot":"whiteBot")
    :game.mode==="local"?color:bot?translate(level===1?"hudPractice":"hudNeural"):translate("you");
  const detail=bot?translate("hudLevel")+" "+level+" · "+translate("levels")[level-1]
    :game.mode==="local"?translate("hudLocal"):color;
  const active=Boolean(game.board&&game.board.turn===side&&!game.finished);
  let chip=translate(bot?"hudAI":"hudPlayer");
  if(game.finished)chip=translate("hudEnd");
  else if(game.replay)chip=translate(active?"hudNext":"hudReplay");
  else if(active){
    const thinking=["thinking","arenaThinking"].includes(game.status);
    chip=translate(thinking?"hudThinking":game.status==="paused"?"paused":"hudTurn");
  }
  return {name,detail,chip,active};
}
export function showPlayerHud(game){
  for(const [id,side,nameId,detailId,chipId] of [
    ["rival-player",1-game.human,"rival-name","rival-detail","opponent-badge"],
    ["human-player",game.human,"human-name","human-detail","turn-chip"]
  ]){
    const model=describePlayer(game,side,t);
    $(nameId).textContent=model.name;
    $(detailId).textContent=model.detail;
    $(detailId).title=model.detail;
    $(chipId).textContent=model.chip;
    $(id).dataset.active=String(model.active);
    $(id).querySelector(".disc").classList.toggle("black",side===0);
  }
}
