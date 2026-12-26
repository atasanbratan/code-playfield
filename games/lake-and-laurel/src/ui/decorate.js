import { STYLES, styleArt } from "../model/garden.js";
import { artUrl } from "../model/catalog.js";
import { cleanName } from "../model/garden-save.js";
import { el, button, image, title } from "./dom.js";

function nameField(state, actions) {
  const label = el("label", "cat-name", "Name");
  const input = el("input");
  input.type = "text";
  input.maxLength = 14;
  input.autocomplete = "off";
  input.placeholder = "Luna, Milo, Bella…";
  input.value = state.catName;
  input.addEventListener("input", () => {
    state.catName = cleanName(input.value);
    actions.decorated();
  });
  label.append(input);
  return label;
}

// Choices change the real garden behind the panel as soon as they are tapped.
export function decorateView(state, actions, id) {
  const open = Object.keys(STYLES).filter(key => state.rewards.includes(STYLES[key].needs));
  const current = open.includes(id) ? id : open[0];
  const index = open.indexOf(current), style = STYLES[current];
  const screen = el("section", "home-view garden-view decorate-view");
  screen.append(title("Decorate", button("Done", () => actions.garden())));
  const panel = el("div", "garden-progress cream");
  panel.append(el("h2", "", style.title));
  if (current === "cat") panel.append(nameField(state, actions));
  const grid = el("div", "choice-grid");
  const pictured = !["light", "tune"].includes(current);
  for (const [option, name] of Object.entries(style.options)) {
    const control = button("", () => {
      state.choices[current] = option;
      for (const other of grid.children) other.setAttribute("aria-pressed", String(other === control));
      actions.decorated(current);
    }, "choice");
    if (pictured) control.append(image(artUrl(styleArt(current, option))));
    control.append(el("span", "", name));
    control.setAttribute("aria-pressed", String(state.choices[current] === option));
    grid.append(control);
  }
  panel.append(grid);
  if (open.length > 1) {
    const nav = el("div", "button-row page-nav");
    nav.append(button("Previous", () => actions.decorate(open.at(index - 1))),
      button("Next", () => actions.decorate(open[(index + 1) % open.length]), "gold"));
    panel.append(nav);
  }
  screen.append(panel);
  return screen;
}
