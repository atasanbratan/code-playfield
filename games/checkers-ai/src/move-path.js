// Full engine moves can share their destination, so choose hop by hop.
export function nextHops(moves, prefix) {
  return [...new Set(moves.filter(m => prefix.every((s,i) => m.path[i] === s))
    .map(m => m.path[prefix.length]).filter(s => s !== undefined))];
}
export function matchingMove(moves,prefix) {
  return moves.find(m => m.path.length === prefix.length && prefix.every((s,i) => m.path[i] === s));
}
// Engine captures are a sorted set, not the order that pieces are jumped.
function coordinate(square) {
  const row=Math.floor(square/4);
  return {row,col:(square%4)*2+(row%2===0?1:0)};
}

function betweenOnDiagonal(square,from,to) {
  const a=coordinate(from),b=coordinate(to),p=coordinate(square);
  const dr=b.row-a.row,dc=b.col-a.col,pr=p.row-a.row,pc=p.col-a.col;
  return Math.abs(dr)===Math.abs(dc)&&Math.abs(pr)===Math.abs(pc)&&
    Math.sign(pr)===Math.sign(dr)&&Math.sign(pc)===Math.sign(dc)&&
    Math.abs(pr)>0&&Math.abs(pr)<Math.abs(dr);
}

// Keep one entry per hop; a flying king may cross several empty squares.
// Consume already-captured victims so a later English revisit cannot capture twice.
export function capturesByHop(move) {
  const remaining=new Set(move.captures);
  return move.path.slice(1).map((landing,hop)=>{
    const victim=[...remaining].find(square=>betweenOnDiagonal(square,move.path[hop],landing));
    if(victim!==undefined)remaining.delete(victim);
    return victim;
  });
}

export function preview(cells,moves,prefix,russian) {
  const shown = cells.slice();
  const captured = [];
  if (prefix.length < 2) return {shown,captured};
  const move = moves.find(m => prefix.every((s,i) => m.path[i] === s));
  if (!move) return {shown,captured};
  const victims=capturesByHop(move);
  let piece = cells[prefix[0]];
  shown[prefix[0]]=0;
  for (let i=1;i<prefix.length;i++) {
    const victim=victims[i-1];
    if (victim !== undefined) {
      captured.push(victim);
      if (!russian) shown[victim]=0;
    }
    const sq=prefix[i];
    if (russian && piece===1 && sq>=28) piece=2;
    if (russian && piece===3 && sq<4) piece=4;
  }
  shown[prefix.at(-1)]=piece;
  return {shown,captured};
}
