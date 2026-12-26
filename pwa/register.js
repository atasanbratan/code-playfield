import { recordRecent } from "./recent-history.js";
import { askWorker } from "./loading-flow.js";

const status = document.getElementById("offline-status");

async function setupWorker() {
  if (!("serviceWorker" in navigator) || !window.isSecureContext) {
    throw new Error("Offline mode requires HTTPS and a supported browser.");
  }
  const hadController = Boolean(navigator.serviceWorker.controller);
  if (status && hadController) {
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  }
  const workerUrl = new URL("../sw.js", import.meta.url);
  const scope = new URL("../", import.meta.url).pathname;
  await navigator.serviceWorker.register(workerUrl, { scope, updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  if (status) status.textContent = "Hub ready offline. Download only the games you want.";
  return registration;
}

function connectWorker() {
  let timer;
  // The first visit saves the whole hub before this resolves; slow phone connections need the time.
  const deadline = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Offline service is taking too long.")), 60000);
  });
  return Promise.race([setupWorker(), deadline]).finally(() => clearTimeout(timer));
}

export const workerReady = connectWorker().catch(error => {
  if (status) status.textContent = "Offline downloads unavailable. You can still play online.";
  console.warn("Code Playfield offline setup:", error.message);
  return null;
});

export async function packageRequest(action, id, onProgress) {
  const registration = navigator.serviceWorker?.controller
    ? { active: navigator.serviceWorker.controller } : await workerReady;
  if (!registration?.active) throw new Error("Offline service unavailable");
  return askWorker(port => {
    (navigator.serviceWorker.controller ?? registration.active).postMessage({ action, id }, [port]);
  }, onProgress);
}

const game = location.pathname.match(/\/games\/([^/]+)\//)?.[1];
if (game && !new URLSearchParams(location.search).has("capture")) recordRecent(game);
if (game && navigator.onLine && !document.getElementById("game-loading")) {
  // A direct link or the Play button both save the complete game in the background.
  packageRequest("auto", game).catch(error => console.warn("Offline game:", error.message));
}
