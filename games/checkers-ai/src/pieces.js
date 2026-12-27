export function createPiece(value,captured=false) {
  const piece=document.createElement("span");
  piece.className="piece"+(value>=3?" black":"")+(captured?" captured":"");
  if(value===2||value===4){
    piece.classList.add("king");
    const crown=document.createElement("span");
    crown.className="crown";
    crown.textContent="\u265B";
    piece.append(crown);
  }
  return piece;
}
