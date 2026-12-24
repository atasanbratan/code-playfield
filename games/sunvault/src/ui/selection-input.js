import { canSwap, isGem, portalDestination, allCells } from "../model/board.js";
import { legalMoves } from "../model/matches.js";
import { touchCue } from "./audio.js";

export function selectionInput(game, view, controls, prepare, attempt, settings, feedback) {
  let selected = -1;
  function reset() { selected = -1; view.highlight(-1); }
  function select(index) {
    if (!prepare()) return;
    if (!isGem(game.board[index])) {
      reset();
      controls.message.textContent = game.board[index] === "P" ? "Twin portals link distant neighboring gems."
        : "Match gems beside the obstacle to break it.";
      return;
    }
    touchCue(settings);
    if (selected >= 0 && canSwap(game.board, selected, index)) { attempt(selected, index); return; }
    selected = selected === index ? -1 : index;
    const offered = selected < 0 ? [] : allCells.filter(i => isGem(game.board[i])
      && portalDestination(game.board, selected, i));
    view.highlight(selected, offered);
  }
  function hint() {
    if (!prepare()) return;
    const pair = legalMoves(game.board)[0];
    if (!pair) return;
    reset();
    view.highlight(-1, [], pair);
    feedback.hint(pair);
    controls.message.textContent = "The owl reveals two gems. Swap the highlighted pair.";
  }
  return { select, reset, hint };
}
