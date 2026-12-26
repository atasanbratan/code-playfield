// Browser events around the game: pausing, leaving, returning, and sound permission.
export function rememberView() {
  if (!history.state?.inside) history.pushState({ inside: true }, "");
}

export function setupLifecycle({ board, home, save, audio }) {
  const dialog = document.getElementById("pause-dialog");
  function leaveBoard() {
    for (const open of document.querySelectorAll("dialog[open]")) open.close();
    board()?.saveStable();
    home();
  }
  document.getElementById("resume").addEventListener("click", () => dialog.close());
  document.getElementById("visit-garden").addEventListener("click", leaveBoard);
  // The phone's Back button returns to the garden instead of leaving the game.
  window.addEventListener("popstate", leaveBoard);
  window.addEventListener("pagehide", () => { board()?.saveStable(); save(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) board()?.saveStable(); });
  // Phones only allow sound from certain gestures, so try on each until it runs.
  for (const kind of ["pointerdown", "pointerup", "keydown"]) document.addEventListener(kind, () => audio.unlock());
}
