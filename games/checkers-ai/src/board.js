import { canSelect } from "./online/protocol.js";
import { nextHops, preview } from "./move-path.js";
import { $,t } from "./locale.js";
import { captureSquares,captureHops,landingSources } from "./capture-focus.js";
import { createPiece } from "./pieces.js";
import { hiddenSquare } from "./motion.js";
export function draw(game,onClick) {
  const {board,moves,prefix,variant,last,human}=game;
  if (!board) return;
  const {shown,captured}=preview(board.cells,moves,prefix,variant==="russian");
  const targets=nextHops(moves,prefix);
  const blocked=!canSelect(game)||game.replay||game.mode==="spectator";
  const focusSquares=captureSquares(moves,prefix,blocked);
  const hops=captureHops(moves,prefix,blocked);
  const nodes=[];
  const focus=document.activeElement?.dataset.square;
  for(let i=0;i<64;i++) {
    const tile=human===1?63-i:i;
    const r=Math.floor(tile/8),c=tile%8;
    const dark=(r+c)%2!==0;
    const sq=document.createElement(dark?"button":"div");
    sq.className="sq"+(dark?" dark":"");
    if(dark) {
      const n=r*4+Math.floor(c/2);
      const v=shown[n];
      sq.type="button";
      sq.dataset.square=n;
      sq.setAttribute("aria-label",String.fromCharCode(97+c)+(8-r));
      if(prefix.at(-1)===n) sq.classList.add("selected");
      if(!blocked&&prefix.length&&targets.includes(n))sq.classList.add("target");
      const sources=landingSources(hops,n);
      if(sources.length){
        sq.classList.add("target","capture-target");
        if(sources.length>1)sq.classList.add("capture-shared");
        sq.setAttribute("aria-label",sq.getAttribute("aria-label")+" - "+t("captureLanding"));
      }
      if(!blocked&&!prefix.length&&targets.includes(n)&&!focusSquares.length)sq.classList.add("available");
      if(focusSquares.includes(n)){
        sq.classList.add("capture-required");
        sq.setAttribute("aria-label",sq.getAttribute("aria-label")+" — "+t("captureFocus"));
      }
      if(last&&[last.from,last.to].includes(n)) sq.classList.add("last");
      if(hiddenSquare()===n)sq.classList.add("moving-target");
      if(v)sq.append(createPiece(v,captured.includes(n)));
      sq.disabled=game.watching||game.mode==="spectator"||Boolean(game.replay);
      sq.onclick=()=>onClick(n);
    }
    nodes.push(sq);
  }
  $("board").replaceChildren(...nodes);
  if(focus!==undefined)$("board").querySelector('[data-square="'+focus+'"]')?.focus({preventScroll:true});
  const count=side=>board.cells.filter(v=>v&&(side===0?v>=3:v<3)).length;
  $("bot-count").textContent=count(1-human);
  $("you-count").textContent=count(human);
  document.querySelector(".human").classList.toggle("black",human===0);
  document.querySelector(".rival").classList.toggle("black",human===1);
}
