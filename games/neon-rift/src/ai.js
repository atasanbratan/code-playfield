import {SIZE,DIR,inside,index,turn} from './constants.js';
// Bounded flood fill judges remaining connected escape space.
export function available(board,x,z,limit) {
  if(!inside(x,z) || board[index(x,z)]) return 0;
  const seen=new Uint8Array(SIZE*SIZE);
  const queue=[index(x,z)];
   seen[queue[0]]=1;
  for(let head=0;head<queue.length && queue.length<limit;head++){
    const cell=queue[head],cx=cell%SIZE,cz=Math.floor(cell/SIZE);
    for(const [dx,dz] of DIR){
      const nx=cx+dx,nz=cz+dz,k=index(nx,nz);
      if(inside(nx,nz)&&!board[k]&&!seen[k]){
        seen[k]=1;
         queue.push(k);
      }
    }
  }
  return Math.min(limit,queue.length);
}
export function chooseDirection(rider,board,riders,mode,random=Math.random){
  const options=[rider.dir,turn(rider.dir,-1),turn(rider.dir,1)];
  let best=options[0],score=-Infinity;
  for(const direction of options){
    const [dx,dz]=DIR[direction],x=rider.x+dx,z=rider.z+dz;
    if(!inside(x,z)||board[index(x,z)]) continue;
    const room=available(board,x,z,mode.horizon);
    let corridor=0;
    for(let n=1;n<=8;n++){
      const a=x+dx*n,b=z+dz*n;
      if(!inside(a,b)||board[index(a,b)]) break;
      corridor++;
    }
    const opponents=riders.filter(r=>r.alive&&r.id!==rider.id);
    const closeness=opponents.reduce((s,r)=>Math.max(s,12-Math.abs(r.x-x)-Math.abs(r.z-z)),0);
    const value=room*2+corridor*2+closeness*.7+(direction===rider.dir?3:0)+random()*mode.noise*mode.horizon;
    if(value>score){score=value;
    best=direction}
  }
  return best;
}
