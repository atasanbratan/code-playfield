let audio;
let volume;
let silent = false;

export function unlock() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    volume = audio.createGain();
    volume.connect(audio.destination);
    volume.gain.value = silent ? 0 : 1;
  }
  if (audio.state === "suspended") audio.resume().catch(() => {});
}

export function mute(value) {
  silent = value;
  if (volume) volume.gain.setTargetAtTime(value ? 0 : 1, audio.currentTime, 0.01);
}

function chirp(delay, duration, contour, gain, type = "sine") {
  const voice = audio.createOscillator();
  const amp = audio.createGain();
  voice.type = type;
  voice.connect(amp).connect(volume);
  const start = audio.currentTime + delay;
  const pitch = 0.96 + 0.08 * Math.random();
  contour.forEach((frequency, i) => {
    const time = start + i * duration / (contour.length - 1);
    if (!i) voice.frequency.setValueAtTime(frequency * pitch, time);
    else voice.frequency.exponentialRampToValueAtTime(frequency * pitch, time);
  });
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.018);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  voice.start(start);
  voice.stop(start + duration);
}

function answer(i, delay, gain) {
  const base = 550 + (i * 37) % 340;
  chirp(delay, 0.26, [base, base * 1.46, base * 1.25, base], gain, "triangle");
  chirp(delay + 0.085, 0.19, [base, base * 1.27, base * 0.94], gain * 0.7);
}

export function play(event, count = 0) {
  if (!audio || silent) return;
  if (event === "jump") {
    chirp(0, 0.3, [690, 1250, 1340, 1210, 1390], 0.14);
    answer(count, 0.12, 0.105);
    answer(count + 4, 0.18, 0.073);
  }
  if (event === "duck") {
    chirp(0, 0.26, [740, 520, 390], 0.15, "triangle");
    chirp(0.08, 0.34, [490, 380, 310, 356], 0.1);
  }
  if (event === "perfect") chirp(0, 0.16, [935, 1680, 1740], 0.055);
  if (event === "miss") {
    chirp(0, 0.37, [750, 885, 615, 430], 0.16, "triangle");
    chirp(0.16, 0.44, [630, 335, 280, 250], 0.13);
  }
  if (event === "home") answer(count, 0, 0.045);
  if (event === "cheer") {
    for (let i = 0; i < 9; i++) answer(i, 0.097 * i, 0.08);
  }
}
