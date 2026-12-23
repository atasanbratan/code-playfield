import { MODES, nameOf, artUrl, faceUrl } from "../model/catalog.js";
import { faceOf } from "../model/round.js";
import { el, image, button, title } from "./dom.js";

export function createBoardView(round, callbacks) {
  const screen = el("section", "puzzle-view");
  const hint = button("Hint", callbacks.hint);
  screen.append(title(MODES[round.mode], button("Pause", callbacks.pause), hint));
  const panel = el("div", "board-panel");
  const instruction = el("h2", "", round.mode === "memory" ? "Turn over two cards" : "Find the matching pairs");
  const progress = el("p", "board-progress");
  progress.setAttribute("role", "status");
  const label = el("div", "board-heading");
  label.append(instruction, progress);
  const grid = el("div", "tile-grid");
  const count = round.order.length;
  const columns = count === 6 ? 3 : 4;
  const mobileColumns = count <= 8 ? 2 : count === 12 ? 3 : 4;
  grid.style.setProperty("--columns", columns);
  grid.style.setProperty("--rows", Math.ceil(count / columns));
  grid.style.setProperty("--mobile-columns", mobileColumns);
  grid.style.setProperty("--mobile-rows", Math.ceil(count / mobileColumns));
  grid.style.setProperty("--flat-columns", count / 2);
  grid.dataset.count = String(round.order.length);
  const buttons = new Map();
  for (const [index, tile] of round.order.entries()) {
    const control = button("", () => callbacks.select(tile), "tile");
    control.dataset.tile = tile;
    control.dataset.index = String(index);
    const picture = image(artUrl("card-back"));
    const check = el("span", "tile-check", "✓");
    check.setAttribute("aria-hidden", "true");
    control.append(picture, check);
    control.addEventListener("animationend", event => {
      if (event.target === control && event.animationName === "match-away") {
        control.classList.remove("celebrating", "correct");
      }
    });
    grid.append(control);
    buttons.set(tile, { control, picture, index });
  }
  panel.append(label, grid);
  screen.append(panel);

  function render(pending, hinted = []) {
    progress.textContent = (round.mode === "daily" ? "Daily puzzle" : "Level " + round.level)
      + " · " + round.matched.length / 2 + "/" + round.order.length / 2 + " pairs";
    hint.disabled = Boolean(pending) || hinted.length > 0;
    for (const [tile, { control, picture, index }] of buttons) {
      const matched = round.matched.includes(tile);
      const selected = round.selected === tile;
      const comparing = Boolean(pending?.tiles.includes(tile));
      const isHint = hinted.includes(tile);
      const celebrating = control.classList.contains("celebrating");
      const visible = round.mode !== "memory" || selected || comparing || isHint || celebrating;
      const face = faceOf(tile);
      const source = visible ? faceUrl(face) : artUrl("card-back");
      if (picture.getAttribute("src") !== source) picture.src = source;
      control.classList.toggle("face-down", !visible);
      control.classList.toggle("selected", selected);
      control.classList.toggle("matched", matched);
      control.classList.toggle("correct", celebrating);
      control.classList.toggle("incorrect", comparing && pending.kind === "miss");
      control.classList.toggle("hinted", isHint);
      const focused = document.activeElement === control;
      control.disabled = matched;
      if (matched && focused) {
        const next = [...buttons.values()].find(entry => !round.matched.includes(entry.control.dataset.tile));
        next?.control.focus({ preventScroll: true });
      }
      control.setAttribute("aria-disabled", String(matched));
      control.setAttribute("aria-pressed", String(selected));
      control.setAttribute("aria-label", "Card " + (index + 1) + ", " + (matched ? "matched"
        : visible ? nameOf(face) : "face down"));
    }
  }

  render(null);
  return { screen, render, celebrate(tiles) {
    for (const tile of tiles) buttons.get(tile)?.control.classList.add("celebrating");
  } };
}
