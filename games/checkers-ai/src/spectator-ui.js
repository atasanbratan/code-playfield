import { $, t } from "./locale.js";

export function bindSpectatorControls(getPlayback) {
  $("arena-toggle").onclick = () => {
    const player = getPlayback();
    if (player?.state().playing) player.pause();
    else player?.resume();
  };
  $("arena-previous").onclick = () => getPlayback()?.previous();
  $("arena-next").onclick = () => getPlayback()?.next();
  $("arena-speed").onclick = event => {
    const speed = event.target.closest("[data-speed]")?.dataset.speed;
    if (speed) getPlayback()?.setSpeed(Number(speed));
  };
}

export function showSpectator(game) {
  const spectator = game.mode === "spectator";
  $("spectator-controls").hidden = !spectator || !game.playback;
  $("match").classList.toggle("spectator", spectator);
  if (!spectator || !game.playback) return;
  const state = game.playback;
  const name = side => {
    const level = side === 0 ? game.blackSkill : game.whiteSkill;
    return t(side === 0 ? "black" : "white") + " · " + level + " " + t("levels")[level-1];
  };
  $("rival-name").textContent = name(1 - game.human);
  $("human-name").textContent = name(game.human);
  $("opponent-badge").textContent = "AI";
  $("match-mode").textContent = t("spectator");
  $("match-rule").textContent = t(game.variant);
  const label = state.finished || game.failed || game.status === "paused" ? t(game.status)
    : t(game.board.turn === 0 ? "black" : "white") + " · " + t(game.status);
  $("status").textContent = label;
  $("turn-chip").textContent = !state.playing ? t(state.finished ? game.status : "paused")
    : game.board.turn === game.human ? t("arenaTurn") : "AI";
  $("rule-note").hidden = true;
  $("restart").hidden = false;
  $("result-actions").hidden = true;
  $("search-stats").hidden = false;
  $("depth").textContent = game.info?.depth ?? "–";
  $("nodes").textContent = game.info?.nodes?.toLocaleString() ?? "–";
  $("time").textContent = game.info ? Math.round(game.info.elapsed ?? 0) + " ms" : "–";
  const lastSide = game.board.turn === 0 ? "white" : "black";
  $("arena-counter").textContent = t("moveNumber") + " " + state.index + " / " + state.count
    + (state.index ? " · " + t(lastSide) : "");
  $("arena-toggle").textContent = t(state.playing ? "pause" : "resumePlayback");
  $("arena-toggle").dataset.playing = String(state.playing);
  $("arena-toggle").disabled = state.finished || game.failed;
  $("arena-previous").disabled = state.index === 0;
  $("arena-next").disabled = state.finished || state.thinking || game.failed;
  for (const button of $("arena-speed").querySelectorAll("[data-speed]")) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.speed) === state.speed));
  }
}
