// Each segment receives the same arc, capped so long captures stay snappy.
export function squareCenter(square,human) {
  const row=Math.floor(square/4);
  const col=(square%4)*2+(row%2===0?1:0);
  const flip=human===1;
  return { x:(flip?7-col:col)*12.5+6.25, y:(flip?7-row:row)*12.5+6.25 };
}
export function motionPlan(path,human) {
  const hops=Math.max(1,path.length-1);
  const duration=Math.min(225*hops,680);
  const frames=[];
  const put=(point,offset,lift)=>frames.push({
    left:point.x+"%",top:point.y+"%",offset,
    transform:"translate(-50%,-50%) scale("+lift+")"
  });
  put(squareCenter(path[0],human),0,1);
  for(let i=1;i<path.length;i++){
    const a=squareCenter(path[i-1],human),b=squareCenter(path[i],human);
    put({x:(a.x+b.x)/2,y:(a.y+b.y)/2},(i-.5)/hops,1.16);
    put(b,i/hops,1);
  }
  return {frames,duration,hopDuration:duration/hops};
}
