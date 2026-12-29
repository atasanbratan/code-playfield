// Short pitched squeaks with a second, filtered harmonic for each puff's vowel.
let context;
let master;
let muted = false;

export function unlock() {
  if (!window.AudioContext) return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
  }
  if (context.state === "suspended") context.resume().catch(() => {});
}

export function mute(value) {
  muted = value;
  if (master) master.gain.setTargetAtTime(value ? 0 : 1, context.currentTime, 0.012);
}

function squeak(delay, seconds, pitches, volume = 0.14) {
  const start = context.currentTime + delay;
  const jitter = 0.96 + Math.random() * 0.08;
  const volumeNode = context.createGain();
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2500;
  tone.connect(volumeNode).connect(master);
  const envelope = volumeNode.gain;
  envelope.setValueAtTime(0, start);
  envelope.linearRampToValueAtTime(volume, start + 0.018);
  envelope.setTargetAtTime(0, start + seconds * 0.65, seconds * 0.07);
  for (const harmonic of [1, 2]) {
    const voice = context.createOscillator();
    voice.type = harmonic === 1 ? "triangle" : "sine";
    const gain = context.createGain();
    gain.gain.value = harmonic === 1 ? 1 : 0.19;
    voice.connect(gain).connect(tone);
    pitches.forEach((hz, i) => {
      const time = start + seconds * i / (pitches.length - 1);
      const frequency = hz * harmonic * jitter;
      if (!i) voice.frequency.setValueAtTime(frequency, time);
      else voice.frequency.exponentialRampToValueAtTime(frequency, time);
    });
    voice.start(start);
    voice.stop(start + seconds);
  }
}

export function play(event, score) {
  if (muted || !master) return;
  if (event === "flight") {
    squeak(0, 0.13, [380, 650, 520]);
    squeak(0.07, 0.47, [530, 1030, 1200, 1090, 1140, 970, 720]);
  } else if (event === "star") {
    const pitch = 1040 + score * 175;
    squeak(0, 0.13, [pitch * 0.68, pitch, pitch], 0.072);
  } else if (event === "flap") {
    squeak(0, 0.17, [660, 990, 810]);
  } else if (event === "miss") {
    squeak(0, 0.19, [805, 930, 580]);
    squeak(0.17, 0.46, [610, 490, 530, 390, 350, 225]);
  } else if (event === "hug") {
    squeak(0, 0.18, [230, 540, 265]);
    squeak(0.36, 0.19, [440, 735, 560]);
    squeak(0.55, 0.16, [540, 820, 720]);
    squeak(0.72, 0.34, [760, 980, 815, 900, 530]);
  } else if (event === "hello") {
    squeak(0, 0.16, [480, 765, 650]);
    squeak(0.14, 0.25, [640, 975, 845, 690]);
  }
}
