export function matchMessage(result) {
  const words = [];
  if (result.magic) words.push(result.magic);
  if (result.fusion) words.push("Spell fusion!");
  if (result.waves.length > 1) words.push(result.waves.length + "x cascade");
  if (result.last) words.push("Eclipse finale!");
  if (result.shuffled) words.push("Free reshuffle");
  return words.join(" / ") || "Well done. Match the same rune again!";
}

export function renderMatchFeedback(controls, result) {
  controls.message.textContent = matchMessage(result);
  if (result.magic || result.fusion) {
    controls.owl.classList.remove("react");
    requestAnimationFrame(() => controls.owl.classList.add("react"));
  }
}
