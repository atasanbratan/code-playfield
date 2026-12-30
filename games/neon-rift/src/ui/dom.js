export const byId = id => document.getElementById(id);

// Skipping unchanged text keeps the page layout idle during play.
export function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}
