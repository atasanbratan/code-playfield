import { select, resolveTurn, complete, hintPair } from "../model/round.js";
import { recordDiscovery } from "../model/progress.js";
import { createBoardView } from "./board-view.js";
import { announce } from "./dom.js";

export function createBoardController(round, state, actions, audio) {
  let pending = null, hinted = [], timer = 0, disposed = false, completed = false;
  const dialog = document.getElementById("pause-dialog");
  const view = createBoardView(round, { select: handleSelect, hint, pause });
  const delay = ms => state.settings.reducedMotion ? Math.min(100, ms) : ms;

  function render() { if (!disposed) view.render(pending, hinted); }

  function settle() {
    clearTimeout(timer);
    if (!pending) return;
    const pair = pending;
    pending = null;
    const face = resolveTurn(round, pair);
    if (face) {
      recordDiscovery(state, face);
      audio.play("match", round.matched.length / 2 - 1);
      announce("Match! " + round.matched.length / 2 + " pairs found.");
    } else {
      audio.play("miss");
      announce("Not a pair. Try again.");
    }
    actions.save();
    render();
    if (complete(round) && !completed) {
      completed = true;
      audio.play("complete");
      actions.finish(round);
    }
  }

  function handleSelect(tile) {
    if (disposed || pending || hinted.length || dialog.open || completed) return;
    audio.unlock();
    const turn = select(round, tile);
    if (!turn) return;
    if (turn.kind === "select") {
      audio.play("select");
      actions.save();
      render();
      return;
    }
    pending = turn;
    render();
    timer = setTimeout(settle, turn.kind === "match" ? delay(350) : 1000);
  }

  function clearHint() {
    clearTimeout(timer);
    hinted = [];
    render();
  }

  function hint() {
    if (disposed || pending || hinted.length || dialog.open) return;
    hinted = hintPair(round);
    if (!hinted.length) return;
    audio.play("hint");
    announce("A matching pair is highlighted for two seconds.");
    render();
    timer = setTimeout(clearHint, 2000);
  }

  function pause() {
    if (pending) settle();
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
    saveStable() { if (pending) settle(); if (hinted.length) clearHint(); actions.save(); } };
}
