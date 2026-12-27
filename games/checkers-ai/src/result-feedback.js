import {settled} from "./motion.js";
export function resultCue(status){
  if(status==="lost")return "loss";
  if(status==="draw")return "draw";
  if(["won","whiteWon","blackWon"].includes(status))return "win";
}
export async function announceResult(game,current,cue,wait=settled){
  if(!game.finished||game.announced)return;
  game.announced=true;
  await wait();
  if(current())cue(resultCue(game.status));
}
