import { button, notice } from "./dom.js";

export function available() {
  return Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen);
}
export function syncFullscreen() {
  for (const item of document.querySelectorAll(".fullscreen")) {
    item.hidden = !available();
    item.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
    item.setAttribute("aria-pressed", String(Boolean(document.fullscreenElement)));
  }
  document.getElementById("pause-fullscreen").hidden = !document.fullscreenElement;
}
export async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen({ navigationUI: "hide" });
  } catch {
    notice("Full screen isn't available. You can keep playing.");
  }
  syncFullscreen();
}
export function fullscreenButton() {
  const control = button("Full screen", toggleFullscreen, "fullscreen");
  control.hidden = !available();
  control.textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
  return control;
}
document.addEventListener("fullscreenchange", syncFullscreen);
