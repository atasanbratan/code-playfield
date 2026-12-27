let audio;
export function clickSound(capture) {
  try {
    audio ??= new AudioContext();
    audio.resume();
    const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
    osc.type="triangle";
    osc.frequency.setValueAtTime(capture?260:440,now);
    osc.frequency.exponentialRampToValueAtTime(105,now+.055);
    gain.gain.setValueAtTime(.07,now);
    gain.gain.exponentialRampToValueAtTime(.001,now+.09);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now+.1);
  } catch { /* Sound is optional. */ }
}
