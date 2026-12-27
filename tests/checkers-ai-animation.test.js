import { test } from "node:test";
import assert from "node:assert/strict";
import { squareCenter,motionPlan } from "../games/checkers-ai/src/motion-plan.js";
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
  assert.equal(plan.frames.length,2*path.length-1);
  for(let i=0;i<path.length;i++){
    const center=squareCenter(path[i],0),frame=plan.frames[2*i];
    assert.equal(frame.left,center.x+"%");
    assert.equal(frame.top,center.y+"%");
    assert.equal(frame.offset,i/(path.length-1));
  }
  assert.ok(plan.duration<=680);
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
