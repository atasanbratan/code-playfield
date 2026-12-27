// Practice selects a complete legal move; higher levels use the original search.
export async function chooseBotMove(engine,game,random=Math.random,now=()=>performance.now()){
  const skill=game.skill;
  if(skill!==1){
    return engine.call("best",{board:game.board,opts:{skillLevel:skill,maxDepth:24,maxTimeMs:150+skill*55}});
  }
  const start=now();
  if(!game.moves.length)throw new Error("No legal practice move");
  const move=game.moves[Math.floor(random()*game.moves.length)];
  return {move,depth:0,nodes:0,elapsed:now()-start};
}
