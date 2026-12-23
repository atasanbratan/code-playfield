const status = document.getElementById("offline-status");

if ("serviceWorker" in navigator && window.isSecureContext) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  // Refresh the hub on release changes; never interrupt gameplay mid-run.
  if (status && hadController) {
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
  }
  const workerUrl = new URL("../sw.js", import.meta.url);
  const scope = new URL("../", import.meta.url).pathname;

  navigator.serviceWorker.register(workerUrl, { scope, updateViaCache: "none" })
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      if (status) status.textContent = "All games are ready to play offline.";
    })
    .catch(error => {
      // Installation should never stop the normal online game.
      if (status) status.textContent = "Offline download not available yet. You can still play online.";
      console.warn("Code Playfield offline setup:", error.message);
    });
} else if (status) {
  status.textContent = "Offline mode requires HTTPS and a supported browser.";
}
