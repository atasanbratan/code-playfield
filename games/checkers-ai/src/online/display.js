import { cellName } from "../presentation.js";
import { $, t } from "../locale.js";

export function presentRoom(game, broadcast) {
  const player = broadcast.get("play");
  const viewers = broadcast.get("watch");
  const share = $("share-live");
  share.hidden = game.remote || !game.board || $("match").hidden;
  document.querySelector("header .brand").hidden = !share.hidden;
  share.textContent = player && !player.count ? t("playerInvite")
    : viewers ? t("live") + " · " + viewers.count : t("shareLive");
  $("match").classList.toggle("watching", Boolean(game.watching));
  $("fullscreen").hidden = !game.watching || !document.fullscreenEnabled;
  $("fullscreen").textContent = t(document.fullscreenElement ? "exitScreen" : "fullscreen");
  $("retry-room").hidden = !game.remote || !["full", "failed"].includes(game.connection);
  $("last-move").hidden = !game.watching || !game.last;
  if (game.watching && game.last) {
    const path = game.last.path.map(cellName).join(game.last.captures.length ? " × " : " → ");
    $("last-move").textContent = t("lastMove") + " · " + path;
  }
  $("live-info").hidden = !game.remote && !game.online;
  $("play-again").textContent = t("playAgain");
  if (!game.remote && !game.online) return;
  $("match-mode").textContent = t(game.watching ? "live" : "online");
  $("restart").hidden = true;
  $("result-actions").hidden = !game.finished || game.remote;
  $("play-again").textContent = t("rematch");
  const index = game.remote ? game.index : (game.record?.frames.length ?? 1) - 1;
  $("live-info").textContent = t("moveNumber") + " " + index;
  if (game.remote && !game.connected) $("status").textContent = t(game.connection);
  else if (game.online && !game.connected && !game.finished) {
    $("status").textContent = t(player?.status === "failed" ? "failed" : "waiting");
  }
}

export function setupScreen() {
  let lock, active = false;
  async function update() {
    if (!active || document.hidden) {
      await lock?.release();
      lock = null;
    } else if (!lock) {
      try { lock = await navigator.wakeLock?.request("screen"); }
      catch { /* Some browsers and power saving modes disallow wake locks. */ }
      if (!active && lock) await update();
    }
  }
  document.addEventListener("visibilitychange", update);
  document.addEventListener("fullscreenchange", () => {
    $("fullscreen").textContent = t(document.fullscreenElement ? "exitScreen" : "fullscreen");
  });
  $("fullscreen").onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { $("fullscreen").hidden = true; }
  };
  return enabled => {
    if (active === enabled) return;
    active = enabled;
    void update();
  };
}
