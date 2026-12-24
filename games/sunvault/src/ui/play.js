import { renderMatchFeedback } from "./match-message.js";
import { el, screen } from "./dom.js";
import { tileBoard } from "./tiles.js";
import { installSwipes } from "./swipes.js";
import { selectionInput } from "./selection-input.js";
import { hud } from "./hud.js";
import { animator } from "./animation.js";
import { turnFeedback } from "./turn-feedback.js";
import { canSwap } from "../model/board.js";
import { playMove } from "../model/game.js";
import { activateEclipse } from "../model/magic.js";
import { useGift } from "../model/progression.js";
import { cue, stopAudio } from "./audio.js";

export function mountPlay(profile, actions) {
  const game = profile.active, settings = profile.settings;
  let resultTimer;
  const view = tileBoard(i => input.select(i), attempt);
  const controls = hud(game, { hint: () => input.hint(), pause, eclipse, gift }, profile);
  const area = el("div", "board-space"), frame = el("div", "board-frame");
  frame.append(view.board); area.append(frame);
  screen("game", controls.side, area, controls.magic);
  view.paint(game.board, game.damage);
  const animation = animator(view, settings);
  const feedback = turnFeedback(view, controls, settings);
  const input = selectionInput(game, view, controls, prepareInput, attempt, settings, feedback);
  installSwipes(view, attempt, input.select, prepareInput, settings);

  function prepareInput() {
    if (actions.paused() || game.status !== "playing") return false;
    // A new gesture interrupts only presentation. The saved final board is authoritative.
    animation.finishTurn();
    feedback.clearHint();
    controls.update();
    return true;
  }
  function finish() {
    clearTimeout(resultTimer);
    animation.stop(); feedback.stop(); stopAudio(); input.reset();
    view.paint(game.board, game.damage); controls.update();
    if (game.status !== "playing" && !actions.paused()) actions.result();
  }
  function pause() { if (game.status === "playing") actions.pause(finish); }
  function attempt(a, b) {
    if (!prepareInput() || !canSwap(game.board, a, b)) return;
    input.reset();
    const result = playMove(game, a, b);
    if (!result) {
      controls.message.textContent = "No match. Try another pair - no move spent.";
      animation.rejected(a, b);
      return;
    }
    if (game.status === "won") game.presentationPending = true;
    actions.changed();
    let announced = false;
    const duration = animation.play(result, a, b, (snapshot, phase, wave) => {
      controls.update(snapshot || game);
      if (phase === "anticipation" && wave) feedback.footprint(result, wave);
      if (phase === "impact" && wave) feedback.fly(result, wave);
      if (!announced && (phase === "impact" || phase === "final")) {
        renderMatchFeedback(controls, result); announced = true;
      }
    });
    if (game.status !== "playing") {
      resultTimer = setTimeout(() => {
        animation.finishTurn(); controls.update();
        const wait = game.status === "won" ? animation.victory(game.board) : 0;
        resultTimer = setTimeout(actions.result, wait);
      }, duration + (settings.motion && game.status === "won" ? 160 : 0));
    }
  }
  function eclipse() {
    if (!prepareInput() || !activateEclipse(game)) return;
    actions.changed(); controls.update();
    controls.message.textContent = "Total Eclipse! Five free moves. Double rune charge.";
    cue(settings, "eclipse");
    feedback.eclipse();
  }
  function gift() {
    if (!prepareInput() || !useGift(profile)) return;
    input.reset(); actions.changed();
    view.paint(game.board, game.damage); controls.update();
    controls.message.textContent = "The owl bestowed an enchanted gemstone.";
  }
  if (game.status !== "playing") actions.result();
  return { finish };
}
