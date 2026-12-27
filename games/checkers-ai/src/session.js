// Nonvisual match decisions stay separate from the UI and worker lifecycle.
export function nextTurn(game,result,home){
  if(result!=="ongoing"){
    if(result==="draw")return {status:"draw",finished:true,busy:true};
    const mine=game.human===0?"black":"white";
    const status=game.mode==="local"?result+"Won":result===mine?"won":"lost";
    return {status,finished:true,busy:true};
  }
  if(game.mode==="ai"&&game.board.turn!==game.human){
    return {status:"thinking",busy:true,waitingBot:home,search:!home};
  }
  return {status:game.moves.some(m=>m.captures.length)?"capture":"turn",busy:false,waitingBot:false};
}
