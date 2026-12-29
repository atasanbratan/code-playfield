import { element, button } from "./dom.js";
import { design } from "./mosaic.js";
import { glass } from "./mosaic-board.js";

const PAGE_SIZE = 5;

export function mosaicTray(level, current, onSelect, onRotate) {
  const root = element("div", "pane-tray");
  const tiles = element("div", "tray-tiles");
  const nav = element("div", "row tray-nav");
  const number = element("span", "tray-page");
  let page = 0, selection = null;
  const previous = button("‹", () => { page--; refresh(); }, "tray-arrow");
  const next = button("›", () => { page++; refresh(); }, "tray-arrow");
  previous.setAttribute("aria-label", "Previous pieces");
  next.setAttribute("aria-label", "Next pieces");
  const rotate = button("↻ Rotate", onRotate);
  rotate.setAttribute("aria-label", "Rotate selected pane clockwise");
  nav.append(previous, number, next, rotate);
  root.append(tiles, nav);

  function refresh(selected = selection, jump = false) {
    selection = selected;
    const remaining = current.order.filter(cell => !current.placed.includes(cell));
    const pages = Math.max(1, Math.ceil(remaining.length / PAGE_SIZE));
    if (jump && remaining.includes(selected)) page = Math.floor(remaining.indexOf(selected) / PAGE_SIZE);
    page = Math.min(Math.max(0, page), pages - 1);
    tiles.replaceChildren();
    for (const cell of remaining.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
      const selected = cell === selection;
      const item = button("", () => onSelect(cell), "tray-pane");
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
      item.setAttribute("aria-label", "Pane " + (current.order.indexOf(cell) + 1));
      item.append(glass(level, design(level.id).size, cell, current.rotation[cell]));
      tiles.append(item);
    }
    previous.disabled = page === 0;
    next.disabled = page + 1 === pages;
    rotate.disabled = selection === null || current.solved;
    number.textContent = (page + 1) + " / " + pages;
  }
  refresh();
  return { root, refresh };
}
