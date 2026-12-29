import { packageRequest } from "./register.js";
import { createGameLaunch, prepareGame, progressDetails, waitForControl } from "./loading-flow.js";

const screen = document.getElementById("game-loading");
const status = screen.querySelector("[role='status']");
const bar = screen.querySelector("progress");
const retry = screen.querySelector(".cp-load-retry");
const online = screen.querySelector(".cp-load-online");
const entry = new URL("./src/main.js", location.href);
const id = screen.dataset.game;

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
  const offlineIssue = /not in the offline catalog/.test(error.message)
    ? "This game needs a hub update. Play online or return to Games."
    : "Could not save the game. Check your connection or play online.";
  message(allowOnline ? offlineIssue : "The game could not start. Check your connection and reload.");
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
  retry.hidden = online.hidden = bar.hidden = true;
  if (id === "checkers-ai" && /^#(play|watch)(=|$)/.test(location.hash) && !document.getElementById("room")) {
    message("Open Games and update Checkers AI, then reopen your invitation.");
    return;
  }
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

function offerOnline() {
  online.hidden = false;
  if (!bar.hasAttribute("value")) message("Still checking saved assets. Wait or play online.");
}

const launch = createGameLaunch({
  prepare: notify => prepareGame({
    request: (action, onProgress) => packageRequest(action, id, onProgress),
    online: () => navigator.onLine,
    progress: notify
  }),
  open: startGame,
  waitForWorker: () => waitForControl(navigator.serviceWorker),
  online: () => navigator.onLine,
  progress,
  slow: offerOnline,
  failed: error => showError(error, true)
});

online.addEventListener("click", launch.start);
retry.hidden = true;
if (new URLSearchParams(location.search).has("capture")) {
  launch.start();
} else {
  message("Checking saved assets...");
  bar.removeAttribute("value");
  launch.prepareThenOpen();
}
