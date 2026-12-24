export const CLIPS = {
  match: { offset: .060, gainDb: -5, peakDb: -6.1 },
  portal: { offset: .090, gainDb: 2, peakDb: -17.4 },
  eclipse: { offset: .025, gainDb: -2, peakDb: -12.2 }
};
export const MAX_VOICES = 8;
export const HAPTIC_GAP = 100;
export const MATCH_GAP = 65;
export const amplitude = db => 10 ** (db / 20);

export function soundSpec(kind, depth = 1, spell = false) {
  const clip = CLIPS[kind];
  if (!clip) return null;
  const gainDb = clip.gainDb - (kind === "match" && spell ? 4 : 0);
  const rate = kind === "match" ? Math.min(1.16, 1 + .04 * Math.max(0, depth - 1)) : 1;
  return { offset: clip.offset, rate, gain: amplitude(gainDb), peak: amplitude(clip.peakDb + gainDb) };
}

export function replaceVoice(active, kind) {
  const ordinary = active.filter(voice => voice.kind !== "eclipse");
  if (kind === "eclipse") return active.find(voice => voice.kind === kind) || null;
  return ordinary.length >= MAX_VOICES - 1 ? ordinary[0] : null;
}

export function masterGain(active) {
  const peaks = active.reduce((sum, voice) => sum + voice.peak, 0);
  // Two dB nominal trim, with peak-sum headroom for overlapping samples.
  return Math.min(amplitude(-2), peaks ? .82 / peaks : 1);
}

export function hapticDuration(kind, spell = false) {
  if (kind === "eclipse" || (kind === "match" && spell)) return 22;
  return kind === "match" ? 10 : 0;
}
