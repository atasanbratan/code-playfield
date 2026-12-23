import { Game } from "./game.js";
import { createGameAudio } from "./effects/audio.js";
import { createRenderer } from "./render/renderer.js";
import { bindInput } from "./input.js";
import { startLoop } from "./loop.js";
import { createDiagnostics } from "./replay/diagnostics.js";

const canvas = document.getElementById("game");
const capture = new URLSearchParams(location.search).has("capture");
const audio = createGameAudio(capture);
const game = new Game(audio.play);
const render = createRenderer(canvas, capture);

// Capture mode is used by the video production workflow.
if (capture) {
  document.body.classList.add("capture");
  game.restart();
} else {
  bindInput(canvas, game, audio);
  startLoop(game, render);
}

render(game);
window.gameAPI = createDiagnostics(game, render, canvas);
