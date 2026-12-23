import { Game } from "./game.js";
import { createGameAudio } from "./effects/audio.js";
import { createRenderer } from "./render/renderer.js";
import { bindInput } from "./input.js";
import { startLoop } from "./loop.js";
import { createDiagnostics } from "./replay/diagnostics.js";
import { createLevelMap } from "./ui/level-map.js";
import { createRotationGate } from "./ui/rotation.js";

const canvas = document.getElementById("game");
const capture = new URLSearchParams(location.search).has("capture");
const audio = createGameAudio(capture);
let levelMap;
const game = new Game(event => {
  audio.play(event);
  const crashed = ["hit", "needle_hit", "cutter_hit"].includes(event.type);
  if (event.type === "win" || (game.level.mode === "endless" && crashed)) {
    levelMap?.complete();
  }
});
const render = createRenderer(canvas, capture);

// Preserve the original level and creative overlays for Film Lab capture.
if (capture) {
  document.body.classList.add("capture");
  game.start();
} else {
  levelMap = createLevelMap(game, audio);
  const rotation = createRotationGate();
  bindInput(canvas, game, audio, levelMap, rotation);
  startLoop(game, render, () => !rotation.blocked && !levelMap.isOpen);
  levelMap.open();
}

render(game);
window.gameAPI = createDiagnostics(game, render, canvas);
