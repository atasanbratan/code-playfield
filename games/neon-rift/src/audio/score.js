// Original adaptive score in D minor: layers join as the round becomes more dangerous.
const TEMPO = 118;
const SIXTEENTH = 60 / TEMPO / 4;
const MINOR = [0, 3, 7], MAJOR = [0, 4, 7];
const CHORDS = [[38, MINOR], [34, MAJOR], [41, MAJOR], [36, MAJOR], [38, MINOR], [43, MINOR], [34, MAJOR], [33, MAJOR]];
const BASS = [0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 12, 0, 10, 0, 7, 12];
const ARP = [0, 1, 2, 3, 2, 1, 4, 2, 0, 2, 3, 5, 4, 2, 1, 3];
export const pitch = note => 440 * 2 ** ((note - 69) / 12);

export class Score {
  constructor(context, output, noise) {
    this.context = context;
    this.noise = noise;
    this.drums = context.createGain();
    this.drums.gain.value = .9;
    this.drums.connect(output);
    // The kick pushes everything else down for a moment, which gives the pulse.
    this.duck = context.createGain();
    this.filter = context.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.Q.value = 5;
    this.filter.connect(this.duck).connect(output);
    this.pads = context.createBiquadFilter();
    this.pads.type = 'lowpass';
    this.pads.frequency.value = 900;
    this.pads.connect(this.duck);
    this.intensity = .3;
    this.timer = 0;
  }

  start() {
    if (this.timer) return;
    this.step = 0;
    this.next = this.context.currentTime + .08;
    this.timer = setInterval(() => this.schedule(), 40);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = 0;
  }

  schedule() {
    const now = this.context.currentTime;
    // A sleeping tab must not come back with a burst of late notes.
    if (this.next < now - .2) this.next = now + .05;
    while (this.next < now + .16) {
      this.play(this.step++, this.next);
      this.next += SIXTEENTH;
    }
  }

  play(step, at) {
    const beat = step % 16, [root, shape] = CHORDS[Math.floor(step / 32) % CHORDS.length], power = this.intensity;
    this.filter.frequency.setTargetAtTime(260 + power * 2300 + Math.sin(step * .05) * 120, at, .08);
    this.tone(this.filter, 'sawtooth', root + BASS[beat], at, SIXTEENTH * .9, beat % 4 ? .13 : .18, 7);
    if (step % 32 === 0) {
      for (const [i, part] of [...shape, 12].entries()) {
        this.tone(this.pads, 'sawtooth', root + 24 + part, at, SIXTEENTH * 31, .032, i % 2 ? 9 : -9, .5);
        this.tone(this.pads, 'sawtooth', root + 12 + part, at, SIXTEENTH * 31, .03, i % 2 ? -6 : 6, .5);
      }
      this.tone(this.pads, 'square', root, at, SIXTEENTH * 14, .09, 0, .05);
    }
    if (power > .25 && beat % 4 === 0) this.kick(at);
    if (power > .4 && beat % 8 === 4) this.hiss(at, .17, 1700, .2);
    if (power > .4 && beat % 2 === 0) this.hiss(at, .035, 8200, beat % 4 ? .08 : .04);
    if (power > .6) {
      const rung = ARP[beat], note = root + 36 + shape[rung % 3] + 12 * Math.floor(rung / 3);
      this.tone(this.filter, 'square', note, at, SIXTEENTH * 1.6, .035 * power, 4);
    }
  }

  tone(output, type, note, at, length, volume, detune = 0, attack = .006) {
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.value = pitch(note);
    oscillator.detune.value = detune;
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.linearRampToValueAtTime(volume, at + attack);
    gain.gain.setValueAtTime(volume, at + Math.max(attack, length * .6));
    gain.gain.linearRampToValueAtTime(.0001, at + length);
    oscillator.connect(gain).connect(output);
    oscillator.start(at);
    oscillator.stop(at + length + .02);
  }

  kick(at) {
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    oscillator.frequency.setValueAtTime(150, at);
    oscillator.frequency.exponentialRampToValueAtTime(42, at + .11);
    gain.gain.setValueAtTime(.62, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + .3);
    oscillator.connect(gain).connect(this.drums);
    oscillator.start(at);
    oscillator.stop(at + .32);
    this.duck.gain.setValueAtTime(.35, at);
    this.duck.gain.linearRampToValueAtTime(1, at + SIXTEENTH * 3);
  }

  hiss(at, length, frequency, volume) {
    const source = this.context.createBufferSource(), filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    source.buffer = this.noise;
    filter.type = 'highpass';
    filter.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + length);
    source.connect(filter).connect(gain).connect(this.drums);
    source.start(at, Math.random() * .5, length + .02);
  }
}
