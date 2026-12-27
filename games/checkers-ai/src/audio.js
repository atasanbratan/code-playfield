let audio;
export function getAudio(){
  return audio??=new AudioContext();
}
function note(type,frequency,end,gainValue,start,length){
  const osc=audio.createOscillator(),gain=audio.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(frequency,start);
  osc.frequency.exponentialRampToValueAtTime(end,start+length*.65);
  gain.gain.setValueAtTime(.0008,start);
  gain.gain.exponentialRampToValueAtTime(gainValue,start+.004);
  gain.gain.exponentialRampToValueAtTime(.0008,start+length);
  osc.connect(gain).connect(audio.destination);
  osc.start(start);
  osc.stop(start+length+.01);
}
function landing(now){
  note("triangle",178,91,.11,now,.105);
  note("square",630,390,.018,now,.025);
  note("sine",430,210,.045,now+.012,.055);
}
function cadence(name,now){
  // The upward triad resolves to the octave; loss descends and softens.
  const tones=name==="win"?[523,659,784,1047]:name==="loss"?[392,349,294,262]:[392,440,392];
  tones.forEach((hz,i)=>{
    note("triangle",hz,hz,name==="loss"?.035:.055,now+i*.14,.18);
    if(name==="win")note("sine",hz*2,hz*2,.012,now+i*.14,.16);
  });
}
export function cue(name) {
  try {
    getAudio();
    audio.resume().catch(()=>{});
    const now=audio.currentTime;
    if(name==="select")note("sine",530,380,.025,now,.06);
    else if(name==="capture"){
      note("triangle",295,92,.105,now,.13);
      note("square",730,230,.023,now,.04);
      note("sine",110,70,.05,now+.03,.16);
    }else if(name==="promotion"){
      landing(now);
      note("triangle",392,392,.055,now+.055,.15);
      note("triangle",587,587,.045,now+.14,.17);
      note("sine",784,784,.04,now+.22,.22);
    }else if(["win","loss","draw"].includes(name))cadence(name,now);
    else landing(now);
  } catch { /* Sound is optional. */ }
}
