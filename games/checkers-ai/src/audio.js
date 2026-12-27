let audio;
function note(type,frequency,end,gainValue,start,length){
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(frequency,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+length*.65);
  gain.gain.setValueAtTime(gainValue,start);
  gain.gain.exponentialRampToValueAtTime(.0008,start+length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start+length+.01);
}
export function cue(name) {
  try {
    audio??=new AudioContext();
    audio.resume().catch(()=>{});
    const now=audio.currentTime;
    if(name==="select")note("sine",530,380,.025,now,.07);
    else if(name==="capture"){
      note("triangle",310,125,.075,now,.11);
      note("sine",165,85,.045,now+.07,.15);
    }else if(name==="promotion"){
      note("sine",330,330,.04,now,.12);
      note("triangle",495,495,.035,now+.08,.16);
      note("sine",660,660,.035,now+.16,.25);
    }else{
      note("triangle",420,160,.055,now,.08);
      note("sine",180,100,.025,now+.025,.1);
    }
  } catch { /* Sound is optional. */ }
}
