import { createPiece } from "./pieces.js";
import { squareCenter,motionPlan,captureTime } from "./motion-plan.js";
import { $ } from "./locale.js";

let active=null;
const tails=new Set();
const reduce=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const layer=()=>$("motion-layer");
export const hiddenSquare=()=>active?.target;
export const settled=()=>active?.done??Promise.resolve();

function settleMotion() {
  if(!active)return;
  const old=active;
  active=null;
  for(const timer of old.timers)clearTimeout(timer);
  for(const item of old.items){item.animation?.cancel();item.node.remove();}
  $("board").querySelectorAll(".moving-target").forEach(node=>node.classList.remove("moving-target"));
  old.resolve();
}
export function finishMotion(){
  settleMotion();
  for(const item of tails){item.animation.cancel();item.node.remove();}
  tails.clear();
}
function add(node,frames,options,tail=false){
  layer().append(node);
  const animation=node.animate(frames,options);
  const item={node,animation};
  if(tail){
    tails.add(item);
    animation.finished.then(()=>{node.remove();tails.delete(item);}).catch(()=>{});
  }else active.items.push(item);
  return animation;
}
function ripple(square,human,delay){
  const point=squareCenter(square,human);
  const ripple=document.createElement("span");
  ripple.className="capture-ring";
  ripple.style.left=point.x+"%";
  ripple.style.top=point.y+"%";
  add(ripple,[{opacity:0,transform:"translate(-50%,-50%) scale(.5)"},
    {opacity:.8,transform:"translate(-50%,-50%) scale(.85)"},
    {opacity:0,transform:"translate(-50%,-50%) scale(1.5)"}],
    {duration:270,delay,fill:"both",easing:"ease-out"},true);
}
export function animateMove({path,value,human,captures=[],promoted=false,rate=1},cue=()=>{}){
  settleMotion();
  if(reduce()||path.length<2||!Element.prototype.animate){
    cue(promoted?"promotion":captures.length?"capture":"move");return;
  }
  const plan=motionPlan(path,human);
  plan.duration/=rate;plan.hopDuration/=rate;
  const target=path.at(-1);
  let resolve;
  const done=new Promise(r=>resolve=r);
  active={target,items:[],timers:[],done,resolve};
  const owner=active;
  layer().dataset.motionPath=path.join("-");
  layer().dataset.motionDuration=String(plan.duration);
  const ghost=createPiece(value);
  ghost.classList.add("moving-piece");
  const animation=add(ghost,plan.frames,{duration:plan.duration,fill:"both",easing:"linear"});
  for(const victim of captures){
    const point=squareCenter(victim.square,human);
    const victimGhost=createPiece(victim.value);
    victimGhost.classList.add("moving-piece");
    victimGhost.style.left=point.x+"%";
    victimGhost.style.top=point.y+"%";
    const delay=captureTime(path,victim.square,victim.hop,human,plan.hopDuration);
    add(victimGhost,[{opacity:1,transform:"translate(-50%,-50%)"},
      {opacity:0,transform:"translate(-50%,-50%) scale(.5)"}],
      {duration:140,delay,fill:"both",easing:"ease-in"},true);
    ripple(victim.square,human,delay);
    owner.timers.push(setTimeout(()=>{if(active===owner)cue("capture");},delay));
  }
  $("board").querySelector('[data-square="'+target+'"]')?.classList.add("moving-target");
  animation.finished.then(()=>{
    if(active!==owner)return;
    layer().dataset.completedPath=path.join("-");
    settleMotion();
    cue(promoted?"promotion":"move");
    if(promoted){
      const piece=$("board").querySelector('[data-square="'+target+'"] .king');
      piece?.animate([{filter:"brightness(2)",scale:"1.2"},{filter:"brightness(1)",scale:"1"}],
        {duration:380,easing:"ease-out"});
    }
  }).catch(()=>{});
}
