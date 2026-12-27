import { preview,capturesByHop } from "./move-path.js";
// Human multi-jumps render hop-by-hop; bot moves render every hop in one timeline.
export function describeMotion(game,move,path) {
  const offset=move.path.indexOf(path[0],path.length===2?game.prefix.length-2:0);
  const start=Math.max(0,offset);
  const original=game.board.cells;
  const shown=preview(original,[move],move.path.slice(0,start+1),game.variant==="russian").shown;
  const value=shown[path[0]];
  const captures=capturesByHop(move).slice(start,start+path.length-1).map((square,hop)=>({
    square,hop,value:original[square]
  })).filter(victim=>victim.square!==undefined&&victim.value!==0);
  return {path,value,human:game.human,captures,promoted:move.promo&&start+path.length===move.path.length};
}
