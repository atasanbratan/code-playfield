// Continuous sounds that follow the bike: motor, wind and the crackle of riding beside a wall.
export class Engine {
  constructor(context, output, noise) {
    this.context = context;
    this.motor = this.voice(output, 'lowpass', 300);
    this.saws = [0, 9, 1205].map(detune => {
      const saw = context.createOscillator();
      saw.type = 'sawtooth';
      saw.detune.value = detune;
      saw.connect(this.motor.filter);
      saw.start();
      return saw;
    });
    this.wind = this.voice(output, 'bandpass', 700);
    this.crackle = this.voice(output, 'highpass', 3200);
    for (const voice of [this.wind, this.crackle]) {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.connect(voice.filter);
      source.start();
    }
  }

  voice(output, type, frequency) {
    const filter = this.context.createBiquadFilter(), gain = this.context.createGain();
    filter.type = type;
    filter.frequency.value = frequency;
    gain.gain.value = 0;
    filter.connect(gain).connect(output);
    return { filter, gain: gain.gain };
  }

  update(rider, active) {
    const now = this.context.currentTime, set = (param, value) => param.setTargetAtTime(value, now, .07);
    const speed = active ? rider.speed : 0;
    for (const saw of this.saws) set(saw.frequency, 30 + speed * 1.05 + Math.abs(rider.steer) * 6);
    set(this.motor.filter.frequency, 140 + speed * (rider.boosting ? 21 : 10));
    set(this.motor.gain, active ? .1 : 0);
    set(this.wind.filter.frequency, 300 + speed * 16);
    set(this.wind.gain, active ? Math.max(0, speed - 30) * .0024 : 0);
    set(this.crackle.gain, active ? rider.grind * .09 : 0);
  }
}
