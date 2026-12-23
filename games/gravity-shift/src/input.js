const flipKeys = ["Space", "ArrowUp", "ArrowDown"];

export function bindInput(canvas, game, audio) {
  function flip(event) {
    event.preventDefault();
    game.input();
  }

  canvas.addEventListener("pointerdown", flip);
  window.addEventListener("keydown", (event) => {
    if (event.repeat) return;

    if (flipKeys.includes(event.code)) flip(event);
    if (event.code === "KeyR") game.restart();
    if (event.code === "KeyM") audio.toggleMute();
  });
}
