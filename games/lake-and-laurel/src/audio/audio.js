import { createInstruments } from "./instruments.js";
import { createMixer } from "./mixer.js";
import { createNature } from "./nature.js";
import { createSounds } from "./sounds.js";
import { SONGS } from "./songs.js";

const AHEAD = 0.8;

export function createAudio(state) {
  const { settings, choices } = state;
  let context, mixer, strike, sounds, nature, song, bar = 0, nextBar = 0, outdoors = false;

  function build() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    context = new AudioContext();
    mixer = createMixer(context);
    strike = createInstruments(context);
    sounds = createSounds(context, mixer, strike);
    nature = createNature(context, mixer.buses.nature);
    sync();
    setInterval(run, 200);
  }

  function sync() {
    if (!context) return;
    mixer.fade("music", settings.music ? 1 : 0, 0.8);
    mixer.fade("effects", settings.effects ? 1 : 0, 0.1);
    mixer.fade("nature", settings.effects && outdoors ? 1 : 0, 1.5);
  }

  function scheduleBar(piece, when) {
    const out = mixer.buses.music, chord = piece.chords[bar % piece.chords.length];
    // A light broken chord under the melody, with small human unevenness.
    [0, 1, 2, 1].forEach((index, i) => {
      const beat = i * 0.75, volume = (i ? 0.05 : 0.08) * (0.85 + Math.random() * 0.3);
      strike("harp", chord[index], when + beat * piece.beat + Math.random() * 0.012, volume, out);
    });
    for (const { beat, note } of piece.melody[bar % piece.melody.length]) {
      strike(piece.lead, note, when + beat * piece.beat + Math.random() * 0.015, 0.11, out);
    }
  }

  function run() {
    if (context.state !== "running" || document.hidden) return;
    if (settings.effects && outdoors) nature.tick(document.body.dataset.light === "evening");
    if (!settings.music) { nextBar = 0; return; }
    const piece = SONGS[state.rewards.includes("violin") ? choices.tune : "waltz"];
    if (piece !== song) [song, bar] = [piece, 0];
    if (nextBar < context.currentTime) nextBar = context.currentTime + 0.15;
    while (nextBar < context.currentTime + AHEAD) {
      scheduleBar(piece, nextBar);
      nextBar += piece.beat * 3;
      bar++;
    }
  }

  function unlock() {
    try {
      if (!context) build();
      if (context.state !== "running" && !document.hidden) context.resume().catch(() => {});
    } catch { /* Sound is optional. */ }
  }

  function play(action, detail) {
    if (!settings.effects || document.hidden) return;
    unlock();
    try { sounds?.[action]?.(detail); } catch { /* A missing sound must never stop a move. */ }
  }

  function speak(text) {
    if (!settings.spoken || !window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en";
    utterance.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) context?.suspend().catch(() => {});
    else context?.resume().catch(() => {});
  });
  return { unlock, play, speak, sync, setOutdoors(value) { outdoors = value; sync(); } };
}
