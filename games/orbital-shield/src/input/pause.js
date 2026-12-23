export function bindPause(canvas, pause) {
  let holdTimer;
  let pausedByHold = false;

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    pausedByHold = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => {
      pausedByHold = true;
      pause("Take a break whenever you need.");
    }, 450);
  });

  function release() {
    clearTimeout(holdTimer);
    // Mobile browsers can synthesize a click on the new pause menu on release.
    setTimeout(() => { pausedByHold = false; }, 100);
  }

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(type, release);
  }

  document.addEventListener("click", (event) => {
    if (!pausedByHold) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    pausedByHold = false;
  }, true);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause("Mission paused while you were away.");
  });
}
