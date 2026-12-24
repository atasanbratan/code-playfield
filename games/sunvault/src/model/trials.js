const trials = {
  10: { name: "The Bound Owl", phases: ["Outer chains", "Ancient binding", "Owl's oath"], color: "gold" },
  20: { name: "The Seal Serpent", phases: ["Stone scales", "Inner seal", "Serpent's heart"], color: "azure" },
  30: { name: "Sunward Colossus", phases: ["Solar armor", "Rune core", "Final binding"], color: "ember" }
};
export const guardianTrial = level => trials[level] || null;

export function trialState(game) {
  const boss = guardianTrial(game.level);
  if (!boss) return null;
  const fraction = Math.min(1, game.progress / game.target);
  return { ...boss, fraction, phase: Math.min(2, Math.floor(fraction * 3)),
    remaining: Math.max(0, game.target - game.progress), released: game.status === "won" };
}
