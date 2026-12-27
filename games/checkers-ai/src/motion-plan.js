// Each segment receives the same arc, capped so long captures stay snappy.
export function squareCenter(square,human) {
  const row=Math.floor(square/4);
  const col=(square%4)*2+(row%2===0?1:0);
  const flip=human===1;
  return { x:(flip?7-col:col)*12.5+6.25, y:(flip?7-row:row)*12.5+6.25 };
}
export function motionPlan(path,human) {
  const hops=Math.max(1,path.length-1);
  const duration=Math.min(290*hops,870);
  const frames=[];
  const put=(point,offset,lift)=>frames.push({
    left:point.x+"%",top:point.y+"%",offset,
    transform:"translate(-50%,-50%) scale("+lift+")"
  });
  put(squareCenter(path[0],human),0,1);
  for(let i=1;i<path.length;i++){
    const a=squareCenter(path[i-1],human),b=squareCenter(path[i],human);
    // Travel stays continuous; the lift eases in and out without stopping at the apex.
    for(let step=1;step<=4;step++){
      const t=step/4;
      const point={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
      put(point,(i-1+t)/hops,1+.16*Math.sin(Math.PI*t)**2);
    }
  }
  return {frames,duration,hopDuration:duration/hops};
}

// Flying kings can pass a victim before or after the hop midpoint.
export function captureTime(path,square,hop,human,hopDuration){
  const a=squareCenter(path[hop],human),b=squareCenter(path[hop+1],human);
  const victim=squareCenter(square,human);
  const fraction=Math.abs((victim.x-a.x)/(b.x-a.x));
  return (hop+fraction)*hopDuration;
}
