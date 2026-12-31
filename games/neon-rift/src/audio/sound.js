import { Score } from './score.js';
import { Engine } from './engine.js';

const KEY = 'neon-rift-sound';
// start pitch, end pitch, seconds, volume, waveform
const CUES = {
  tick: [440, 430, .12, .16, 'square'], go: [880, 860, .4, .18, 'square'], leap: [170, 720, .32, .2, 'triangle'],
  land: [120, 46, .16, .32, 'sine'], cell: [620, 1480, .22, .16, 'triangle'], scrape: [1400, 190, .2, .16, 'sawtooth'],
  crash: [210, 26, .75, .5, 'sawtooth'], win: [294, 588, .7, .2, 'square'], lose: [220, 55, 1, .25, 'sawtooth'],
  collapse: [92, 88, 1.3, .3, 'sawtooth'], boost: [90, 260, .3, .2, 'sawtooth'],
  fire: [520, 70, .4, .3, 'sawtooth'], shield: [240, 720, .5, .2, 'triangle'], seeker: [980, 320, .5, .2, 'square'],
  pulse: [60, 420, .55, .34, 'sawtooth'], hit: [160, 34, .45, .42, 'square'],
  block: [900, 210, .35, .26, 'triangle']
};

function noiseBuffer(context) {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export class Sound {
  constructor() {
    try { this.enabled = localStorage.getItem(KEY) !== 'off'; }
    catch { this.enabled = true; }
    // Keep exact Ogg bytes in the verified asset package rather than a media download URL.
    this.theme = new Audio();
    this.theme.loop = true;
    this.volume = .75;
    this.themeReady = fetch(new URL('../../assets/night-drive.txt', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error('Music unavailable');
        return response.text();
      })
      .then(encoded => {
        const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
        this.theme.src = URL.createObjectURL(new Blob([bytes], { type: 'audio/ogg' }));
        return true;
      }).catch(() => false);
    this.place = null;
  }

  // Browsers only allow sound after a tap or key press, so the audio graph is built on first use.
  open() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (this.context || !Context) return;
    this.context = new Context();
    this.output = this.context.createDynamicsCompressor();
    this.master = this.context.createGain();
    this.master.gain.value = this.volume;
    this.output.connect(this.master).connect(this.context.destination);
    // iPhones ignore the volume of a media element, so the menu track goes through the same master.
    const music = this.context.createGain();
    music.gain.value = .53;
    this.context.createMediaElementSource(this.theme).connect(music).connect(this.master);
    this.noise = noiseBuffer(this.context);
    this.score = new Score(this.context, this.output, this.noise);
    this.engine = new Engine(this.context, this.output, this.noise);
  }

  // The original Wet Asphalt track plays in menus; the adaptive score plays in the arena.
  async play(place) {
    this.place = place;
    if (!this.enabled) return;
    this.open();
    await this.context?.resume().catch(() => {});
    if (place === 'arena') {
      this.theme.pause();
      if (this.place === 'arena' && this.enabled) this.score?.start();
      return;
    }
    this.score?.stop();
    if (await this.themeReady && this.place === 'menu' && this.enabled) this.theme.play().catch(() => {});
  }

  stop() {
    this.place = null;
    this.silence();
  }

  silence() {
    this.theme.pause();
    this.score?.stop();
    this.context?.suspend().catch(() => {});
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem(KEY, this.enabled ? 'on' : 'off'); }
    catch { /* A denied storage write must not prevent playing. */ }
    if (this.enabled) void this.play(this.place || 'menu');
    else this.silence();
    return this.enabled;
  }

  // Squared, so each step of the slider sounds about equally big. Full volume is .75.
  setVolume(percent) {
    this.volume = (percent / 100) ** 2 * .75;
    if (this.context) this.master.gain.setTargetAtTime(this.volume, this.context.currentTime, .03);
  }

  // Lets the player hear a new volume, also while the game is paused and silent.
  async sample() {
    await this.context?.resume().catch(() => {});
    this.cue('cell');
  }

  follow(rider, active, intensity) {
    if (!this.enabled || !this.context) return;
    this.engine.update(rider, active);
    this.score.intensity += (intensity - this.score.intensity) * .02;
  }

  cue(kind, volume = 1) {
    if (!this.enabled || !this.context) return;
    const [from, to, length, level, type] = CUES[kind], now = this.context.currentTime;
    const oscillator = this.context.createOscillator(), gain = this.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length);
    gain.gain.setValueAtTime(level * volume, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + length);
    oscillator.connect(gain).connect(this.output);
    oscillator.start(now);
    oscillator.stop(now + length + .02);
    if (kind === 'crash') this.score.hiss(now, .9, 500, .5 * volume);
  }
}
