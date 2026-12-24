import { amplitude, masterGain, replaceVoice, soundSpec } from "./audio-policy.js";

export function createVoicePool(context) {
  const active = [];
  const master = context.createGain();
  master.connect(context.destination);
  master.gain.value = masterGain(active);
  let previousMaster = master.gain.value;

  function rebalance() {
    const next = masterGain(active);
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    if (next < previousMaster) master.gain.setValueAtTime(next, now);
    else master.gain.setTargetAtTime(next, now, .08);
    previousMaster = next;
  }

  function release(voice, stop = false) {
    const index = active.indexOf(voice);
    if (index < 0) return;
    active.splice(index, 1);
    if (stop) {
      voice.source.onended = null;
      try { voice.source.stop(); } catch {}
    }
    voice.source.disconnect();
    voice.gain.disconnect();
    rebalance();
  }

  function duck() {
    const eclipse = active.find(voice => voice.kind === "eclipse");
    if (!eclipse) return;
    const gain = eclipse.gain.gain;
    const now = context.currentTime;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(now);
    else { gain.cancelScheduledValues(now); gain.setValueAtTime(gain.value, now); }
    gain.linearRampToValueAtTime(eclipse.level * amplitude(-5), now + .04);
    gain.linearRampToValueAtTime(eclipse.level, now + .29);
  }

  function play(kind, buffer, depth, options = {}) {
    const spec = soundSpec(kind, depth, options.spell);
    if (!spec || !buffer || buffer.duration <= spec.offset || context.state !== "running") return false;
    const previous = replaceVoice(active, kind);
    if (previous) release(previous, true);
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    source.playbackRate.value = spec.rate;
    gain.gain.value = spec.gain;
    source.connect(gain).connect(master);
    const voice = { kind, source, gain, peak: spec.peak, level: spec.gain };
    active.push(voice);
    source.onended = () => release(voice);
    rebalance();
    if (kind === "match") duck();
    try { source.start(context.currentTime, spec.offset); }
    catch { release(voice, true); return false; }
    return true;
  }

  function stop() {
    for (const voice of [...active]) release(voice, true);
  }
  return { play, stop };
}
