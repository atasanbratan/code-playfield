// Distance-based difficulty keeps increasing even without increasing the speed cap.
// Extra spacing never replaces the independently certified minimum safe gap.
const stages = [
  { distance: 0, name: "Warm-up", extraMin: 140, extraMax: 250 },
  { distance: 7000, name: "Pulse", extraMin: 90, extraMax: 170 },
  { distance: 18000, name: "Rush", extraMin: 45, extraMax: 105 },
  { distance: 33000, name: "Overdrive", extraMin: 15, extraMax: 55 },
  { distance: 52000, name: "Expert", extraMin: 0, extraMax: 25 },
];

export function difficultyAtDistance(distance) {
  let index = 0;
  while (index + 1 < stages.length && distance >= stages[index + 1].distance) index++;
  return { ...stages[index], stage: index + 1 };
}

export function extraGap(distance, between) {
  const difficulty = difficultyAtDistance(distance);
  return between(difficulty.extraMin, difficulty.extraMax);
}

export function oppositeSide(side) {
  return side === "bottom" ? "top" : "bottom";
}
