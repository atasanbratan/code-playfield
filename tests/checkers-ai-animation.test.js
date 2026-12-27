import { test } from "node:test";
import assert from "node:assert/strict";
import { squareCenter,motionPlan,captureTime } from "../games/checkers-ai/src/motion-plan.js";
import { describeMotion } from "../games/checkers-ai/src/turn-motion.js";

test("animated coordinates reverse exactly for Russian white orientation",()=>{
  for(let square=0;square<32;square++){
    const black=squareCenter(square,0),white=squareCenter(square,1);
    assert.equal(black.x+white.x,100);
    assert.equal(black.y+white.y,100);
  }
});
test("each multijump landing appears exactly and duration stays bounded",()=>{
  const path=[4,13,22,29,21,12,5],plan=motionPlan(path,0);
  assert.equal(plan.frames.length,4*(path.length-1)+1);
  for(let i=0;i<path.length;i++){
    const center=squareCenter(path[i],0),frame=plan.frames[4*i];
    assert.equal(frame.left,center.x+"%");
    assert.equal(frame.top,center.y+"%");
    assert.equal(frame.offset,i/(path.length-1));
  }
  assert.equal(plan.duration,870);
});
test("single and short chained moves are slower with continuous travel",()=>{
  const one=motionPlan([22,15],0);
  assert.equal(one.duration,290);
  assert.equal(one.hopDuration,290);
  const two=motionPlan([22,15,6],0);
  assert.equal(two.duration,580);
  assert.equal(two.hopDuration,290);
  assert.equal(two.frames[2].transform,"translate(-50%,-50%) scale(1.16)");
  assert.equal(two.frames[4].transform,"translate(-50%,-50%) scale(1)");
  assert.equal(captureTime([22,15,6],18,0,0,two.hopDuration),145);
  assert.equal(captureTime([22,15,6],10,1,0,two.hopDuration),435);
});
test("flying-king captures align to their actual crossing point",()=>{
  const path=[29,15,1];
  const plan=motionPlan(path,1);
  assert.equal(captureTime(path,22,0,1,plan.hopDuration),145);
  const flying=[29,11],long=motionPlan(flying,1);
  assert.equal(captureTime(flying,22,0,1,long.hopDuration),long.duration*.4);
});
test("Russian mid-jump promotion preserves the king for the next hop",()=>{
  const cells=new Int8Array(32);cells[21]=1;cells[25]=3;cells[26]=3;
  const move={from:21,to:23,path:[21,30,23],captures:[25,26],promo:true};
  const game={board:{cells},human:1,variant:"russian",prefix:[21,30,23]};
  const next=describeMotion(game,move,[30,23]);
  assert.equal(next.value,2);
  assert.deepEqual(next.captures,[{square:26,hop:0,value:3}]);
  assert.ok(next.promoted);
});
