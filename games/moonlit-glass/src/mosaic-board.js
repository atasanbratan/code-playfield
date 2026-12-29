import { element, button } from "./dom.js";
import { artwork } from "./levels.js";
import { design } from "./mosaic.js";

export function glass(level, size, index, rotation = 0) {
  const tile = element("span", "glass-tile");
  tile.style.backgroundImage = `url("${artwork(level, true)}")`;
  tile.style.backgroundSize = (size * 100) + "%";
  const x = index % size, y = Math.floor(index / size);
  tile.style.backgroundPosition = `${x / (size - 1) * 100}% ${y / (size - 1) * 100}%`;
  tile.style.transform = `rotate(${rotation * 90}deg)`;
  tile.setAttribute("aria-hidden", "true");
  return tile;
}

export function mosaicBoard(level, current, onCell) {
  const { size, anchors } = design(level.id);
  const space = element("div", "art-space");
  const board = element("div", "painting mosaic-board");
  board.style.setProperty("--count", size);
  board.setAttribute("aria-label", level.title + ", mosaic");
  const cells = [];
  for (let i = 0; i < size * size; i++) {
    const cell = button("", () => onCell(i), "mosaic-cell");
    cell.setAttribute("aria-label", `Row ${Math.floor(i / size) + 1}, column ${i % size + 1}`);
    cells.push(cell);
    board.append(cell);
  }
  function refresh(hinted = null, wrong = null, placed = null) {
    cells.forEach((cell, i) => {
      const filled = anchors.includes(i) || current.placed.includes(i);
      cell.disabled = filled;
      cell.classList.toggle("filled", filled);
      cell.classList.toggle("hint-slot", hinted === i);
      cell.classList.toggle("wrong-slot", wrong === i);
      cell.classList.toggle("new-pane", placed === i);
      if (filled && !cell.firstChild) cell.append(glass(level, size, i));
    });
  }
  refresh();
  space.append(board);
  return { space, refresh };
}
