import { nextHops, preview } from "./move-path.js";
import { $ } from "./locale.js";
export function draw(game,onClick) {
  const {board,moves,prefix,variant,last,human}=game;
  if (!board) return;
  const {shown,captured}=preview(board.cells,moves,prefix,variant==="russian");
  const targets=nextHops(moves,prefix);
  const nodes=[];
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
      if(prefix.length&&targets.includes(n)) sq.classList.add("target");
      if(last&&[last.from,last.to].includes(n)) sq.classList.add("last");
      if(v){
        const piece=document.createElement("span");
        piece.className="piece"+(v>=3?" black":"")+(captured.includes(n)?" captured":"");
        if(v===2||v===4) piece.textContent="♛";
        sq.append(piece);
      }
      sq.onclick=()=>onClick(n);
    }
    nodes.push(sq);
  }
  $("board").replaceChildren(...nodes);
  const count=side=>board.cells.filter(v=>v&&(side===0?v>=3:v<3)).length;
  $("bot-count").textContent=count(1-human);
  $("you-count").textContent=count(human);
  document.querySelector(".human").classList.toggle("black",human===0);
  document.querySelector(".rival").classList.toggle("black",human===1);
}
