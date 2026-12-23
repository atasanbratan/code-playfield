import { announce, button } from "./dom.js";

export function fullscreenAvailable() {
  return Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
}

export function refreshFullscreen() {
  for (const control of document.querySelectorAll(".fullscreen-toggle")) {
    control.hidden = !fullscreenAvailable() || (control.id === "pause-fullscreen" && !document.fullscreenElement);
    control.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
    control.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
  }
}

export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (fullscreenAvailable()) await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    else showNotice();
  } catch {
    showNotice();
  }
  refreshFullscreen();
}

let noticeTimer;
function showNotice() {
  const message = "Full screen isn’t available. You can keep playing.";
  announce(message);
  const notice = document.getElementById("fullscreen-notice");
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 3500);
}

export function fullscreenButton() {
  const control = button(document.fullscreenElement ? "Exit full screen" : "Full screen", toggleFullscreen,
    "fullscreen-toggle link-button");
  control.hidden = !fullscreenAvailable();
  control.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
  return control;
}

export function setupFullscreen() {
  document.addEventListener("fullscreenchange", refreshFullscreen);
  const dialog = document.getElementById("pause-dialog");
  document.getElementById("pause-fullscreen").addEventListener("click", async () => {
    // Enter from home; exit from pause without discarding the active puzzle.
    const paused = dialog.open;
    if (paused) dialog.close();
    await toggleFullscreen();
    if (paused && !dialog.open) dialog.showModal();
  });
  refreshFullscreen();
}
