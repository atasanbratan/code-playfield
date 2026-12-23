import { app, el, screen, notify } from "./dom.js";
import { tileBoard, installSwipes } from "./tiles.js";
import { hud } from "./hud.js";
import { animator } from "./animation.js";
import { canSwap, isGem, portalDestination, allCells } from "../model/board.js";
import { legalMoves } from "../model/matches.js";
import { playMove } from "../model/game.js";
import { activateEclipse } from "../model/magic.js";
import { touchCue, cue } from "./audio.js";

export function mountPlay(profile, actions) {
  const game = profile.active;
  const settings = profile.settings;
  let selected = -1;
  const view = tileBoard(select, attempt);
  const controls = hud(game, { hint, pause, eclipse });
  const area = el("div", "board-space");
  const frame = el("div", "board-frame");
  frame.append(view.board);
  area.append(frame);
  screen("game", controls.side, area, controls.magic);
  view.paint(game.board, game.damage);
  installSwipes(view, attempt, select);
  const animation = animator(view, settings, settle);

  function settle(result) {
    view.paint(game.board, game.damage);
    view.highlight(-1);
    controls.update();
    app.classList.remove("resolving");
    if (result) {
      const words = [];
      if (result.magic) words.push(result.magic);
      if (result.fusion) words.push("Spell fusion!");
      if (result.waves.length > 1) words.push(result.waves.length + "× cascade");
      if (result.last) words.push("Eclipse finale!");
      if (result.shuffled) words.push("Free reshuffle");
      controls.message.textContent = words.join(" • ") || "Well done. Match the same rune again!";
      if (result.magic || result.fusion) {
        controls.owl.classList.remove("react");
        requestAnimationFrame(() => controls.owl.classList.add("react"));
      }
    }
    if (game.status !== "playing" && !actions.paused()) actions.result();
  }
  function finish() { animation.stop(); settle(); }
  function pause() { actions.pause(finish); }
  function select(index) {
    if (animation.busy() || actions.paused() || game.status !== "playing") return;
    if (!isGem(game.board[index])) {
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
  function attempt(a, b) {
    if (animation.busy() || actions.paused() || game.status !== "playing" || !canSwap(game.board, a, b)) return;
    selected = -1;
    view.highlight(-1);
    const initialDamage = game.damage.slice();
    const result = playMove(game, a, b);
    if (!result) {
      controls.message.textContent = "No match. Try another pair — no move spent.";
      animation.rejected(a, b);
      return;
    }
    actions.changed();
    app.classList.add("resolving");
    animation.play(result, a, b, initialDamage);
  }
  function hint() {
    if (animation.busy() || actions.paused()) return;
    const pair = legalMoves(game.board)[0];
    if (!pair) return;
    selected = -1;
    view.highlight(-1, [], pair);
    controls.message.textContent = "The owl reveals two gems. Swap the highlighted pair.";
  }
  function eclipse() {
    if (animation.busy() || actions.paused() || !activateEclipse(game)) return;
    actions.changed();
    controls.update();
    controls.message.textContent = "Total Eclipse! Five free moves. Double rune charge.";
    cue(settings, "eclipse");
    document.body.classList.add("eclipse-pop");
    setTimeout(() => document.body.classList.remove("eclipse-pop"), 1100);
  }
  if (game.status !== "playing") actions.result();
  return { finish };
}
