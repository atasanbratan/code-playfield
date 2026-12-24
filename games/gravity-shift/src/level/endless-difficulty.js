// Wait counts from the previous landing checkpoint to the first allowed
// flip. A shuffled deck controls rhythm as well as which hazards appear.
const stages = [
  {
    distance: 0, name: "Warm-up", wait: [84, 126], height: [405, 470],
    patterns: ["block", "needles", "block", "piston"],
    hint: "Follow the crystals to the clear rail.",
  },
  {
    distance: 7000, name: "Pulse", wait: [46, 80], height: [460, 520],
    patterns: ["piston", "needles", "rotor", "block", "piston needles"],
    hint: "Watch the pistons and blade tips.",
  },
  {
    distance: 18000, name: "Rush", wait: [23, 48], height: [505, 565],
    patterns: ["bounce", "piston rotor", "needles", "rotor", "block piston"],
    hint: "Land on blue, then flip back.",
  },
  {
    distance: 33000, name: "Overdrive", wait: [6, 28], height: [555, 615],
    patterns: ["drop", "bounce", "rotor needles", "piston bounce", "needles piston", "rotor"],
    hint: "Follow the arrows off each lift.",
  },
  {
    distance: 52000, name: "Expert", wait: [0, 10], height: [605, 670],
    patterns: ["kick", "rotor bounce", "drop", "needles piston rotor", "bounce piston", "piston needles", "kick kick"],
    hint: "Read the next gap before you land.",
  },
];

export function difficultyAtDistance(distance) {
  let index = 0;
  while (index + 1 < stages.length && distance >= stages[index + 1].distance) index++;
  return { ...stages[index], stage: index + 1 };
}

export function patternDeck(between) {
  let stage;
  let previous;
  let deck = [];
  return difficulty => {
    if (!deck.length || stage !== difficulty.stage) {
      stage = difficulty.stage;
      deck = [...difficulty.patterns];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = between(0, i);
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (deck[0] === previous) deck.reverse();
    }
    previous = deck.shift();
    return previous;
  };
}
