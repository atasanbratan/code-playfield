export const byId = id => document.getElementById(id);

// Skipping unchanged text keeps the page layout idle during play.
export function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

// Marks one button of a group as the chosen one.
export function select(buttons, chosen) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === chosen));
}
