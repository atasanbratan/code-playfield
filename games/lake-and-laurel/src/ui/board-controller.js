import { select, resolveTurn, complete, hintPair } from "../model/round.js";
import { recordDiscovery } from "../model/progress.js";
import { createBoardView } from "./board-view.js";
import { announce } from "./dom.js";

export function createBoardController(round, state, actions, audio, ui = {}) {
  let pending = null, hinted = [], timer = 0, streak = 0, disposed = false, completed = false;
  const dialog = ui.dialog ?? document.getElementById("pause-dialog");
  const notify = ui.announce ?? announce;
  const createView = ui.createView ?? createBoardView;
  const view = createView(round, { select: handleSelect, hint, pause });

  function render() { if (!disposed) view.render(pending, hinted); }

  function match(turn) {
    const face = resolveTurn(round, turn);
    if (!face) return;
    // Commit immediately; only the matched tiles own their visual animation.
    recordDiscovery(state, face);
    streak++;
    view.celebrate(turn.tiles, streak);
    const pairs = round.order.length / 2;
    audio.play("match", { index: round.matched.length / 2 - 1, pairs, level: round.level, streak });
    notify("Match! " + round.matched.length / 2 + " pairs found.");
    actions.save();
    render();
    if (complete(round) && !completed) {
      completed = true;
      audio.play("complete", { pairs, level: round.level });
      actions.finish(round);
    }
  }

  function settleMiss() {
    clearTimeout(timer);
    if (!pending) return;
    resolveTurn(round, pending);
    pending = null;
    actions.save();
    render();
  }

  function handleSelect(tile) {
    if (disposed || dialog.open || completed || round.matched.includes(tile)) return;
    audio.unlock();
    // A new tap may dismiss a mismatch or hint instead of being swallowed.
    if (pending) settleMiss();
    if (hinted.length) clearHint();

    const turn = select(round, tile);
    if (!turn) return;
    if (turn.kind === "select") {
      audio.play(round.mode === "memory" ? "flip" : "select");
      actions.save();
      render();
    } else if (turn.kind === "match") {
      match(turn);
    } else {
      pending = turn;
      streak = 0;
      audio.play("miss");
      notify("Not a pair. Try again.");
      render();
      timer = setTimeout(settleMiss, 1000);
    }
  }

  function clearHint() {
    clearTimeout(timer);
    hinted = [];
    render();
  }

  function hint() {
    if (disposed || pending || hinted.length || dialog.open || completed) return;
    hinted = hintPair(round);
    if (!hinted.length) return;
    audio.play("hint");
    notify("A matching pair is highlighted for two seconds.");
    render();
    timer = setTimeout(clearHint, 2000);
  }

  function pause() {
    if (pending) settleMiss();
    if (completed || disposed) return;
    if (hinted.length) clearHint();
    actions.save();
    dialog.showModal();
  }

  function dispose() {
    disposed = true;
    clearTimeout(timer);
    if (dialog.open) dialog.close();
  }

  return { screen: view.screen, pause, dispose,
    saveStable() { if (pending) settleMiss(); if (hinted.length) clearHint(); actions.save(); } };
}
