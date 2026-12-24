import { packageRequest } from "./register.js";
import { prepareGame, progressDetails, waitForControl } from "./loading-flow.js";

const screen = document.getElementById("game-loading");
const status = screen.querySelector("[role='status']");
const bar = screen.querySelector("progress");
const retry = screen.querySelector(".cp-load-retry");
const online = screen.querySelector(".cp-load-online");
const entry = new URL("./src/main.js", location.href);
const id = screen.dataset.game;
let starting = false;

function message(text) {
  status.textContent = text;
}

function progress(data) {
  const details = progressDetails(data);
  if (!details) return;
  bar.value = details.fraction;
  message(details.label);
}

function showError(error, allowOnline) {
  console.warn("Code Playfield launch:", error.message);
  message(allowOnline ? "Could not save the game. Check your connection or play online."
    : "The game could not start. Check your connection and reload.");
  bar.hidden = true;
  retry.hidden = false;
  online.hidden = !allowOnline || !navigator.onLine;
}

async function enableStyles() {
  const sheets = [...document.querySelectorAll("link[data-game-style]")];
  await Promise.all(sheets.map(sheet => {
    sheet.media = "all";
    if (sheet.sheet) return;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Style load timed out")), 20000);
      sheet.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true });
      sheet.addEventListener("error", () => { clearTimeout(timer); reject(new Error("Style load failed")); },
        { once: true });
    });
  }));
}

async function startGame() {
  if (starting) return;
  starting = true;
  retry.hidden = online.hidden = bar.hidden = true;
  message("Opening game...");
  try {
    await enableStyles();
    await import(entry.href);
    document.body.removeAttribute("data-game-launch");
    document.body.removeAttribute("aria-busy");
    screen.remove();
  } catch (error) {
    showError(error, false);
  }
}

async function launch() {
  retry.hidden = true;
  if (new URLSearchParams(location.search).has("capture")) {
    await startGame();
    return;
  }
  try {
    message("Checking saved assets...");
    bar.removeAttribute("value");
    await prepareGame({
      request: (action, onProgress) => packageRequest(action, id, onProgress),
      online: () => navigator.onLine,
      progress
    });
    await waitForControl(navigator.serviceWorker);
    await startGame();
  } catch (error) {
    if (!navigator.onLine) {
      // A previously playable package may still work with offline registration unavailable.
      await startGame();
    } else {
      showError(error, true);
    }
  }
}

online.addEventListener("click", startGame);
launch();
