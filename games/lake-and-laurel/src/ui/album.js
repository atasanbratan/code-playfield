import { FACE_IDS, faceUrl, nameOf } from "../model/catalog.js";
import { el, button, title, image } from "./dom.js";
import { showNote } from "./note-dialog.js";

export function albumView(state, actions, page = 0) {
  const screen = el("section", "album-view");
  const pageSize = 4;
  const count = Math.ceil(FACE_IDS.length / pageSize);
  screen.append(title("My Album", button("Garden", actions.garden)));
  const panel = el("div", "cream album-panel");
  panel.append(el("p", "album-caption", "Lake Como · Page " + (page + 1) + " of " + count));
  const grid = el("div", "album-grid");
  for (const face of FACE_IDS.slice(page * pageSize, page * pageSize + pageSize)) {
    const known = state.discoveries.includes(face);
    const tile = el("figure", known ? "discovered" : "locked");
    if (known) {
      tile.tabIndex = 0;
      tile.setAttribute("role", "button");
      tile.addEventListener("click", () => showNote(face));
      tile.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") showNote(face); });
    }
    tile.append(image(faceUrl(face)), el("figcaption", "", known ? nameOf(face) : "Undiscovered"));
    if (!known) tile.setAttribute("aria-label", "An undiscovered illustration");
    grid.append(tile);
  }
  panel.append(grid, el("p", "small-note",
    state.discoveries.length + " of " + FACE_IDS.length + " treasures found. Tap one to read its note."));
  const nav = el("div", "button-row page-nav");
  nav.append(button("Previous", () => actions.album((page + count - 1) % count)),
    button("Next", () => actions.album((page + 1) % count), "gold"));
  panel.append(nav);
  screen.append(panel);
  return screen;
}
