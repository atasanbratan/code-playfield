// Full engine moves can share their destination, so choose hop by hop.
export function nextHops(moves, prefix) {
  return [...new Set(moves.filter(m => prefix.every((s,i) => m.path[i] === s))
    .map(m => m.path[prefix.length]).filter(s => s !== undefined))];
}
export function matchingMove(moves,prefix) {
  return moves.find(m => m.path.length === prefix.length && prefix.every((s,i) => m.path[i] === s));
}
export function preview(cells,moves,prefix,russian) {
  const shown = cells.slice();
  const captured = [];
  if (prefix.length < 2) return {shown,captured};
  const move = moves.find(m => prefix.every((s,i) => m.path[i] === s));
  if (!move) return {shown,captured};
  let piece = cells[prefix[0]];
  shown[prefix[0]]=0;
  for (let i=1;i<prefix.length;i++) {
    const victim=move.captures[i-1];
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
