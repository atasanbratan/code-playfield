// Engine moves already enforce mandatory capture and variant-specific capture rules.
const required=moves=>moves.filter(move=>move.captures.length>0);
const follows=(move,prefix)=>prefix.every((s,i)=>move.path[i]===s);

export function captureSquares(moves,prefix=[],blocked=false){
  if(blocked)return [];
  const captures=required(moves);
  if(prefix.length>1){
    return captures.some(move=>move.path.length>prefix.length&&follows(move,prefix))
      ? [prefix.at(-1)]:[];
  }
  return [...new Set(captures.map(move=>move.from))];
}

// Select automatically only when the rules allow a single capturing piece.
export function mandatoryPrefix(moves,blocked=false){
  const origins=captureSquares(moves,[],blocked);
  return origins.length===1?origins:[];
}

// Show the exact next hop, never a later landing that skips a forced jump.
export function captureHops(moves,prefix=[],blocked=false){
  if(blocked)return [];
  const hops=new Map();
  for(const move of required(moves).filter(move=>follows(move,prefix))){
    const from=prefix.at(-1)??move.from;
    const to=move.path[prefix.length||1];
    if(to!==undefined)hops.set(from+":"+to,{from,to});
  }
  return [...hops.values()];
}
export function landingSources(hops,square){
  return [...new Set(hops.filter(hop=>hop.to===square).map(hop=>hop.from))];
}
