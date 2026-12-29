// Original engine and event effects; authorized local original music loop.
export class Sound {
  constructor() {
    try { this.enabled = localStorage.getItem('neon-rift-sound') !== 'off'; }
    catch { this.enabled = true; }
    // Keep exact Ogg bytes in the verified asset package rather than a media download URL.
    this.music = new Audio();
    this.musicReady = fetch(new URL('../assets/night-drive.txt', import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error('Music unavailable');
        return response.text();
      })
      .then(encoded => {
        const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
        this.music.src = URL.createObjectURL(new Blob([bytes], { type: 'audio/ogg' }));
        return true;
      }).catch(() => false);
    this.music.loop = true;
    this.music.volume = .32;
    this.running = false;
  }

  async start() {
    this.running = true;
    if (!this.enabled) return;
    if (!this.context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) {
        this.context = new Audio();
        this.gain = this.context.createGain();
        this.gain.gain.value = .22;
        this.gain.connect(this.context.destination);
        this.engine = this.context.createOscillator();
        this.engine.type = 'triangle';
        this.engine.frequency.value = 47;
        this.motor = this.context.createGain();
        this.motor.gain.value = 0;
        this.engine.connect(this.motor).connect(this.gain);
        this.engine.start();
      }
    }
    await this.context?.resume().catch(() => {});
    if (await this.musicReady && this.running && this.enabled) this.music.play().catch(() => {});
  }

  stop() {
    this.running = false;
    this.silence();
  }

  silence() {
    this.music.pause();
    if (this.motor) this.motor.gain.setTargetAtTime(0, this.context.currentTime, .06);
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem('neon-rift-sound', this.enabled ? 'on' : 'off'); }
    catch { /* A denied storage write must not prevent playing. */ }
    if (this.enabled && this.running) void this.start();
    else this.silence();
    return this.enabled;
  }

  drive(speed, active) {
    if (!this.enabled || !this.engine) return;
    const now = this.context.currentTime;
    this.engine.frequency.setTargetAtTime(37 + speed * 2.4, now, .15);
    this.motor.gain.setTargetAtTime(active ? .12 : 0, now, .08);
  }

  cue(kind) {
    if (!this.enabled || !this.context) return;
    const now = this.context.currentTime;
    const specs = { turn: [190, 80, .1, .15], crash: [86, 22, .38, .48],
      win: [390, 650, .32, .22], tick: [230, 160, .12, .1] };
    const [f, end, duration, volume] = specs[kind] || specs.turn;
    const oscillator = this.context.createOscillator(), g = this.context.createGain();
    oscillator.type = kind === 'crash' ? 'sawtooth' : 'sine';
    oscillator.frequency.setValueAtTime(f, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + duration);
    g.gain.setValueAtTime(.001, now);
    g.gain.exponentialRampToValueAtTime(volume, now + .012);
    g.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(g).connect(this.gain);
    oscillator.start(now);
    oscillator.stop(now + duration + .01);
  }
}
