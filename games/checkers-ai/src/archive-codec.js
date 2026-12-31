import { matchConfig } from "./settings.js";

const validSquare=n=>Number.isInteger(n)&&n>=0&&n<32;
const validResult=value=>["ongoing","black","white","draw"].includes(value);
function validMove(move){
  return move&&validSquare(move.from)&&validSquare(move.to)&&
    Array.isArray(move.path)&&move.path.length>=2&&move.path.every(validSquare)&&
    Array.isArray(move.captures)&&move.captures.every(validSquare);
}
export function validFrame(frame,index){
  const board=frame?.board;
  return board&&Array.isArray(board.cells)&&board.cells.length===32&&
    board.cells.every(v=>Number.isInteger(v)&&v>=0&&v<=4)&&
    [0,1].includes(board.turn)&&Number.isInteger(board.quiet)&&board.quiet>=0&&
    validResult(frame.result)&&(index===0||validMove(frame.last));
}
function copyMove(move){
  if(!move)return undefined;
  return {...move,path:[...move.path],captures:[...move.captures]};
}
export function captureFrame({board,last,info,result}){
  return {
    board:{...board,cells:[...board.cells]},
    last:copyMove(last),
    info:info?{depth:info.depth,nodes:info.nodes,elapsed:info.elapsed}:undefined,
    result
  };
}
export function restoreFrame(frame){
  return {...frame,board:{...frame.board,cells:Int8Array.from(frame.board.cells)},last:copyMove(frame.last)};
}
export function decodeRecord(raw,id){
  try{
    const r=JSON.parse(raw);
    if(r?.version!==1||r.id!==id||typeof r.id!=="string"||
      !Number.isFinite(r.created)||!Number.isFinite(r.updated)||!r.config||
      !Array.isArray(r.frames)||!r.frames.length||!r.frames.every(validFrame))return null;
    const config = matchConfig(r.config);
    // A saved seat is independent of the menu preference and the first turn.
    if ([0, 1].includes(r.config.human)) config.human = r.config.human;
    return { ...r, config };
  }catch{return null;}
}
