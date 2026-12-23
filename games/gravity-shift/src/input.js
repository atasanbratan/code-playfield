import { STATUS } from "./config.js";

const flipKeys = ["Space", "ArrowUp", "ArrowDown"];

export function bindInput(canvas, game, audio, levels, rotation) {
  function flip(event) {
    if (levels.isOpen || rotation.blocked) return;
    event.preventDefault();
    if (game.status === STATUS.WON) {
      levels.open();
      return;
    }
    game.input();
  }

  canvas.addEventListener("pointerdown", flip);
  window.addEventListener("keydown", event => {
    if (event.repeat) return;
    if (event.code === "Escape") levels.open();
    if (event.code === "KeyM") audio.toggleMute();
    if (levels.isOpen || rotation.blocked) return;
    if (flipKeys.includes(event.code)) flip(event);
    if (event.code === "KeyR") {
      if (game.level.mode === "endless") levels.complete();
      game.restart();
    }
  });
}
