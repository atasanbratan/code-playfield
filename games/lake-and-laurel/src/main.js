import { loadState, saveState, finishRound } from "./model/progress.js";
import { localDate, openGift } from "./model/daily.js";
import { createActions } from "./navigation.js";
import { rememberView, setupLifecycle } from "./lifecycle.js";
import { createAudio } from "./audio/audio.js";
import { applySettings } from "./ui/settings.js";
import { setupFullscreen, refreshFullscreen } from "./ui/fullscreen.js";
import { rewardView } from "./ui/reward.js";
import { createBoardController } from "./ui/board-controller.js";
import { createBoardView } from "./ui/board-view.js";
import { createEffects } from "./ui/effects.js";
import { createGardenScene } from "./ui/garden-scene.js";
import { createSky } from "./ui/sky.js";
import { setupNote, showNote } from "./ui/note-dialog.js";
import { announce } from "./ui/dom.js";

const FINALE = 1000;
const app = document.getElementById("app");
const state = loadState();
const audio = createAudio(state);
const effects = createEffects(state.settings);
const sky = createSky(state.settings);
const scene = createGardenScene(state, { audio, effects, openGift: receiveGift });
let board = null, dailyDate = null;
applySettings(state.settings);

function save() {
  if (!saveState(state)) announce("Progress could not be saved on this device.");
}

function setScene(outdoors) {
  scene.refresh(outdoors);
  sky.show(outdoors);
  audio.setOutdoors(outdoors);
}

function show(view, outdoors = false, inside = true) {
  if (inside) rememberView();
  board?.dispose();
  board = null;
  app.classList.remove("game-layout");
  app.replaceChildren(view);
  refreshFullscreen();
  setScene(outdoors);
}

function playRound(round, date = null) {
  dailyDate = date;
  rememberView();
  save();
  board?.dispose();
  const createView = (item, callbacks) => createBoardView(item, callbacks, effects);
  board = createBoardController(round, state, { save, finish }, audio, { createView });
  board.screen.classList.toggle("first-puzzle", state.puzzles === 0);
  app.classList.add("game-layout");
  app.replaceChildren(board.screen);
  setScene(false);
  audio.speak(round.mode === "memory" ? "Turn over two cards to find a matching pair." : "Find the matching pairs.");
}

function finish(round) {
  const earned = finishRound(state, round, dailyDate);
  save();
  effects.petalRain();
  effects.butterflies(earned?.reward ? 7 : 4);
  // Completion is already saved; the pause only lets the last pair celebrate.
  const reward = rewardView(round, earned, state, actions, dailyDate);
  const finished = board;
  setTimeout(() => { if (board === finished) show(reward); }, state.settings.reducedMotion ? 0 : FINALE);
}

function receiveGift() {
  const face = openGift(state, localDate());
  if (!face) return;
  save();
  audio.play("gift");
  effects.burst(innerWidth / 2, innerHeight * 0.4, 22);
  const days = state.visits.length;
  showNote(face, days === 1 ? "Your first gift. Another waits tomorrow." : days + " gifts from your garden");
  setScene(true);
}

const actions = createActions({ state, show, playRound, save, audio, scene });
setupLifecycle({ board: () => board, home: actions.home, save, audio });
setupNote();
actions.home();
setupFullscreen();
