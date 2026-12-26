// The garden follows the player's own clock unless they chose a light.
export function lightAt(choice, hour) {
  if (choice !== "clock") return choice;
  if (hour < 5 || hour >= 20) return "evening";
  if (hour < 9) return "morning";
  return hour < 17 ? "day" : "golden";
}

export const isEvening = () => document.body.dataset.light === "evening";

export function applyLight(state) {
  const choice = state.rewards.includes("lanterns") ? state.choices.light : "clock";
  document.body.dataset.light = lightAt(choice, new Date().getHours());
}
