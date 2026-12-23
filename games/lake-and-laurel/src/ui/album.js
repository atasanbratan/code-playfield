import { FACE_IDS, faceUrl, nameOf } from "../model/catalog.js";
import { el, button, title, image } from "./dom.js";

export function albumView(state, actions, page = 0) {
  const screen = el("section", "album-view");
  const count = Math.ceil(FACE_IDS.length / 8);
  const next = button("Next", () => actions.album((page + 1) % count));
  screen.append(title("My Album", button("Garden", actions.garden), next));
  const panel = el("div", "cream album-panel");
  panel.append(el("p", "album-caption", "Lake Como · Page " + (page + 1) + " of " + count));
  const grid = el("div", "album-grid");
  for (const face of FACE_IDS.slice(page * 8, page * 8 + 8)) {
    const known = state.discoveries.includes(face);
    const tile = el("figure", known ? "discovered" : "locked");
    tile.append(image(faceUrl(face)), el("figcaption", "", known ? nameOf(face) : "Undiscovered"));
    if (!known) tile.setAttribute("aria-label", "An undiscovered illustration");
    grid.append(tile);
  }
  panel.append(grid, el("p", "small-note", state.discoveries.length + " of " + FACE_IDS.length + " treasures found"));
  screen.append(panel);
  const nav = el("div", "button-row album-nav");
  nav.append(button("Previous", () => actions.album((page + count - 1) % count)),
    button("Garden", actions.garden, "gold"));
  screen.append(nav);
  return screen;
}
