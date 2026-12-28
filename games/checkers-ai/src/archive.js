import { captureFrame, decodeRecord } from "./archive-codec.js";
const prefix="checkers-record-v1:", activeKey="checkers-active-match-v1";
function localStore(){try{return globalThis.localStorage;}catch{return null;}}
const newId=()=>globalThis.crypto?.randomUUID?.()??Date.now()+"-"+Math.random().toString(36).slice(2);

export function createArchive(storage=localStore(),now=Date.now,makeId=newId){
  const records=new Map();
  let activeId=null, failed=!storage;
  try{activeId=storage?.getItem(activeKey)??null;}catch{failed=true;}
  function get(id){
    if(!id)return null;
    if(records.has(id))return records.get(id);
    try{
      const record=decodeRecord(storage?.getItem(prefix+id),id);
      if(record)records.set(id,record);
      return record;
    }catch{failed=true;return null;}
  }
  function save(record,activate=false){
    try{
      storage.setItem(prefix+record.id,JSON.stringify(record));
      if(activate||record.id===activeId)storage.setItem(activeKey,record.id);
      failed=false;
    }catch{failed=true;}
  }
  function begin(config,initial){
    const id=makeId(), created=now();
    const record={version:1,id,config:{...config},created,updated:created,frames:[captureFrame(initial)]};
    records.set(id,record);
    activeId=id;
    save(record,true);
    return record;
  }
  function append(record,frame){
    if(!record||record.frames.at(-1).result!=="ongoing")return;
    record.frames.push(captureFrame(frame));
    record.updated=now();
    save(record);
  }
  function list(){
    try{
      for(let i=0;i<(storage?.length??0);i++){
        const key=storage.key(i);
        if(key?.startsWith(prefix))get(key.slice(prefix.length));
      }
    }catch{failed=true;}
    return [...records.values()].sort((a,b)=>b.updated-a.updated||b.created-a.created);
  }
  return {begin,append,get,list,active:()=>get(activeId),failed:()=>failed};
}
export const archive=createArchive();
