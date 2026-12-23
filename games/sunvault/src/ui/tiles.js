import { el, image } from "./dom.js";
import { color, special, row, column, NAMES, fixed, isGem } from "../model/board.js";
import { SPECIAL_NAMES } from "../model/specials.js";
const sprites = { F: "fire", W: "water", L: "life", M: "moon", S: "sun",
  C: "chains", V: "vines", P: "portal" };

export function tileBoard(select, gesture) {
  const board = el("section", "board");
  board.setAttribute("aria-label", "Eight by eight gemstone board");
  const tiles = Array.from({ length: 64 }, (_, index) => {
    const tile = el("button", "tile");
    tile.type = "button";
    tile.dataset.cell = String(index);
    tile.tabIndex = index === 0 ? 0 : -1;
    tile.addEventListener("click", () => select(index));
    tile.addEventListener("keydown", event => {
      const changes = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };
      if (!(event.key in changes)) return;
      event.preventDefault();
      const next = index + changes[event.key];
      if (next < 0 || next > 63 || (Math.abs(changes[event.key]) === 1 && row(next) !== row(index))) return;
      tiles[index].tabIndex = -1;
      tiles[next].tabIndex = 0;
      tiles[next].focus();
      if (event.shiftKey) gesture(index, next);
    });
    board.append(tile);
    return tile;
  });

  function paint(cells, damage) {
    tiles.forEach((tile, index) => {
      const value = cells[index];
      if (tile.dataset.value === value && tile.dataset.damage === String(damage[index])) return;
      tile.dataset.value = value;
      tile.dataset.damage = String(damage[index]);
      tile.replaceChildren();
      tile.className = "tile";
      if (!value) { tile.setAttribute("aria-label", "Empty tile"); return; }
      const type = special(value);
      const name = isGem(value) ? NAMES[color(value)] : NAMES[value];
      tile.classList.toggle("fixed", fixed(value));
      tile.classList.toggle("cracked", value === "C" && damage[index] === 1);
      tile.append(image("board/" + (type === "p" ? "prism" : sprites[value[0]]), "", "gem"));
      if (type && type !== "p") tile.append(el("span", "special " + type,
        type === "h" ? "↔" : type === "v" ? "↕" : type === "b" ? "✹" : "✦"));
      if (value === "C") tile.append(el("span", "damage", String(damage[index])));
      tile.setAttribute("aria-label", name + (type ? ", " + SPECIAL_NAMES[type] : "")
        + (value === "C" ? ", " + damage[index] + " hits" : "")
        + ", row " + (row(index) + 1) + ", column " + (column(index) + 1));
    });
  }
  function highlight(selected, offered = [], hint = []) {
    tiles.forEach((tile, i) => {
      tile.classList.toggle("selected", i === selected);
      tile.classList.toggle("offered", offered.includes(i));
      tile.classList.toggle("hinted", hint.includes(i));
    });
  }
  return { board, tiles, paint, highlight };
}

export function installSwipes(view, swap, select) {
  let start = null;
  view.board.addEventListener("pointerdown", event => {
    const tile = event.target.closest(".tile");
    if (!tile || event.button !== 0) return;
    start = { i: +tile.dataset.cell, x: event.clientX, y: event.clientY };
    tile.setPointerCapture(event.pointerId);
  });
  view.board.addEventListener("pointerup", event => {
    if (!start) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 17) {
      const delta = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * 8;
      const end = start.i + delta;
      if (end >= 0 && end < 64 && (Math.abs(delta) === 8 || row(end) === row(start.i))) swap(start.i, end);
    } else select(start.i);
    start = null;
  });
  view.board.addEventListener("pointercancel", () => { start = null; });
  view.board.addEventListener("click", event => {
    // Pointer taps are handled above; keyboard/assistive click events still work.
    if (event.detail > 0) { event.stopImmediatePropagation(); event.preventDefault(); }
  }, true);
}
