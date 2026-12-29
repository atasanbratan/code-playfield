import { element, button, frame, header, reduced } from "./dom.js";
import { byId, levels } from "./levels.js";
import { choose } from "./model.js";
import { rotatePane, revealPane } from "./mosaic.js";
import { mosaicBoard } from "./mosaic-board.js";
import { mosaicTray } from "./mosaic-tray.js";
import { glassChord } from "./audio.js";

export function puzzle(state, current, actions) {
  const level = byId(current.id);
  let selected = null, hinted = null, timeout = null;
  const board = mosaicBoard(level, current, selectCell);
  const tray = mosaicTray(level, current, selectPane, rotate);
  const controls = element("section", "controls");
  const score = element("p", "mosaic-score");
  const message = element("p", "instruction", "Pick a pane, then tap its empty space.");
  message.setAttribute("role", "status");
  const footer = element("div", "row");
  const pause = button("Pause", actions.pause);
  const hint = button("Hint", showHint);
  footer.append(pause, hint);
  controls.append(score, message, tray.root, footer);
  const index = levels.indexOf(level) + 1;
  frame("split puzzle", header("Moonlit Glass", "Window " + index + " of 12 · " + level.title),
    board.space, controls);
  refresh();

  function refresh(wrong = null, placed = null, jump = false) {
    score.textContent = `${current.placed.length}/${current.order.length} panes · ${current.mistakes} errors`
      + ` · ${current.hints} hints`;
    tray.refresh(selected, jump);
    board.refresh(hinted, wrong, placed);
  }

  function selectPane(pane) {
    if (current.solved || actions.paused()) return;
    selected = pane;
    if (hinted !== pane) hinted = null;
    message.textContent = "Match the seams. Rotate if needed.";
    refresh();
  }

  function rotate() {
    if (actions.paused() || !rotatePane(current, selected)) return;
    hinted = null;
    actions.save();
    refresh();
  }

  function showHint() {
    if (current.solved || actions.paused()) return;
    if (selected === null) selected = current.order.find(cell => !current.placed.includes(cell));
    if (!revealPane(current, selected)) return;
    hinted = selected;
    actions.save();
    message.textContent = "This pane belongs in the glowing space.";
    refresh(null, null, true);
  }

  function selectCell(cell) {
    if (actions.paused() || current.solved) return;
    if (selected === null) { message.textContent = "Select a pane from the tray first."; return; }
    const result = choose(state, current, selected, cell);
    if (result === "ignored") return;
    actions.save();
    if (result === "wrong") {
      message.textContent = "The seams do not align. Try another fit.";
      refresh(cell);
      clearTimeout(timeout);
      timeout = setTimeout(() => board.refresh(hinted), 500);
      return;
    }
    selected = hinted = null;
    refresh(null, cell);
    glassChord(state.settings);
    message.textContent = result === "complete" ? "The window is restored!" : "Perfect fit. Pick another pane.";
    if (result !== "complete") return;
    hint.disabled = true;
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      actions.clearReveal();
      actions.complete(true);
    }
    actions.setReveal(finish);
    setTimeout(finish, reduced(state.settings) ? 0 : 350);
  }
}
