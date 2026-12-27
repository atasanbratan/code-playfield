import {loopSeconds,score} from "./music-score.js";

export const sampleRate=22050;
const tau=2*Math.PI;
function wave(voice,phase,time,frequency,noise){
  if(voice==="kick")return Math.sin(tau*(frequency+90*Math.exp(-time*34))*time);
  if(voice==="snare"||voice==="hat")return noise;
  if(voice==="bass")return (2/Math.PI)*Math.asin(Math.sin(phase));
  // Band-limited pulse-like harmonics, softened for long listening.
  return (Math.sin(phase)+.28*Math.sin(3*phase)+.09*Math.sin(5*phase))*.72;
}
export function renderMusic(){
  const samples=new Float32Array(Math.round(loopSeconds*sampleRate));
  let seed=18293,peak=0;
  for(const event of score()){
    const start=Math.round(event.at*sampleRate);
    const length=Math.min(Math.round(event.length*sampleRate),samples.length-start);
    const hz=440*2**((event.note-69)/12);
    let previousNoise=0;
    for(let i=0;i<length;i++){
      const time=i/sampleRate;
      const attack=Math.min(1,time/.008);
      const release=Math.min(1,(length-i-1)/(sampleRate*.025));
      const decay=Math.exp(-time*(event.voice==="kick"?20:event.voice==="hat"?36:2.5));
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const raw=seed/2**31-1,noise=(raw-previousNoise)*.5;
      previousNoise=raw;
      const value=wave(event.voice,tau*hz*time,time,hz,noise);
      samples[start+i]+=value*event.gain*attack*release*decay;
    }
  }
  for(const value of samples)peak=Math.max(peak,Math.abs(value));
  // Leave a quiet bed beneath the existing game feedback.
  const gain=peak>0?.065/peak:0;
  for(let i=0;i<samples.length;i++){
    const edge=Math.min(1,i/110,(samples.length-i-1)/110);
    samples[i]*=gain*edge;
  }
  return samples;
}
