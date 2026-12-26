// Original music written for this game. Bars are separated by "|", notes are name:beats.
const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function pitch(name) {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  return 12 * (Number(octave) + 1) + STEPS[letter] + (sharp ? 1 : 0);
}

const bars = text => text.split("|").map(bar => {
  let beat = 0;
  return bar.trim().split(/\s+/).filter(Boolean).map(item => {
    const [name, length] = item.split(":");
    const note = { beat, note: name === "-" ? null : pitch(name), length: Number(length) };
    beat += note.length;
    return note;
  }).filter(note => note.note !== null);
});
const chords = text => text.split("|").map(bar => bar.trim().split(/\s+/).map(pitch));

export const SONGS = {
  waltz: {
    beat: 0.6, lead: "piano",
    chords: chords("C3 G3 E4|A2 E3 C4|F2 C3 A3|G2 D3 B3|C3 G3 E4|E3 B3 G4|F2 C3 A3|G2 D3 B3|"
      + "A2 E3 C4|E3 B3 G4|F2 C3 A3|C3 G3 E4|D3 A3 F4|G2 D3 B3|C3 G3 E4|C3 G3 E4|"
      + "A2 E3 C4|F2 C3 A3|C3 G3 E4|G2 D3 B3|A2 E3 C4|F2 C3 A3|G2 D3 B3|C3 G3 E4"),
    melody: bars("E5:2 G5:1|E5:2 C5:1|A4:2 C5:1|B4:3|E5:2 G5:1|B5:2 G5:1|A5:2 F5:1|G5:3|"
      + "C6:2 B5:1|G5:2 E5:1|F5:1 A5:1 G5:1|E5:3|F5:2 E5:1|D5:1 B4:1 D5:1|C5:3|-:3|"
      + "-:3|-:3|-:3|-:2 G4:1|C5:2 E5:1|A4:2 C5:1|D5:2 B4:1|C5:3"),
  },
  serenade: {
    beat: 0.72, lead: "harp",
    chords: chords("A2 E3 C4|D3 A3 F4|G2 D3 B3|C3 G3 E4|F2 C3 A3|D3 A3 F4|E2 B2 G#3|A2 E3 C4|"
      + "F2 C3 A3|G2 D3 B3|C3 G3 E4|A2 E3 C4|D3 A3 F4|E2 B2 G#3|A2 E3 C4|A2 E3 C4"),
    melody: bars("A4:1 C5:1 E5:1|F5:2 D5:1|B4:1 D5:1 G5:1|E5:3|C5:1 F5:1 A5:1|G5:1 F5:1 D5:1|E5:2 B4:1|C5:3|"
      + "A5:2 G5:1|G5:1 F5:1 D5:1|E5:2 G5:1|E5:3|F5:1 E5:1 D5:1|C5:1 B4:1 G#4:1|A4:3|-:3"),
  },
};

// Each puzzle is one phrase. The last two pairs always bring it home.
const TUNES = [
  ["E5 G5 A5 G5 E5 C5 D5 E5 G5 F5", "D5 C5"], ["C5 E5 G5 C6 B5 G5 A5 F5 E5 F5", "D5 C5"],
  ["G4 C5 D5 E5 G5 E5 F5 D5 E5 A4", "B4 C5"], ["A4 C5 E5 D5 C5 E5 G5 A5 G5 E5", "D5 C5"],
  ["G5 E5 F5 G5 C6 A5 G5 E5 F5 A4", "B4 C5"],
].map(([opening, ending]) => ({ opening: opening.split(" ").map(pitch), ending: ending.split(" ").map(pitch) }));

export function puzzleTune(level, pairs) {
  const { opening, ending } = TUNES[level % TUNES.length];
  return [...Array.from({ length: pairs - 2 }, (_, i) => opening[i % opening.length]), ...ending];
}

const PENTATONIC = [60, 62, 64, 67, 69];
export const pentatonic = index => PENTATONIC[index % 5] + 12 * Math.floor(index / 5);
