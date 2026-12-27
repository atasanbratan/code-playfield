import {getAudio} from "./audio.js";
import {renderMusic,sampleRate} from "./music-render.js";

// One source, one shared playback context, one cached original loop.
export function createMusic(context=getAudio,render=renderMusic){
  let buffer,source,gain,revision=0,desired=false,offset=0,started=0;
  function stop(){
    desired=false;
    revision++;
    if(!source)return;
    const audio=context();
    offset=(offset+audio.currentTime-started)%buffer.duration;
    try{source.stop();}catch{}
    source.disconnect();
    gain.disconnect();
    source=gain=undefined;
  }
  async function start(){
    if(desired)return;
    desired=true;
    const token=++revision;
    try{
      const audio=context();
      await audio.resume();
      if(!desired||token!==revision)return;
      if(!buffer){
        const samples=render();
        buffer=audio.createBuffer(1,samples.length,sampleRate);
        buffer.copyToChannel(samples,0);
      }
      source=audio.createBufferSource();
      gain=audio.createGain();
      source.buffer=buffer;
      source.loop=true;
      source.connect(gain).connect(audio.destination);
      gain.gain.setValueAtTime(0,audio.currentTime);
      gain.gain.linearRampToValueAtTime(1,audio.currentTime+.06);
      started=audio.currentTime;
      source.start(0,offset);
    }catch{
      if(token===revision){desired=false;source=undefined;}
    }
  }
  return {start,stop};
}
export const music=createMusic();
