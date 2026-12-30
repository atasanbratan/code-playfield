import { packageRequest } from "./register.js";

const cards = document.querySelectorAll("[data-game]");
const size = bytes => bytes >= 1000000 ? (bytes / 1000000).toFixed(1) + " MB"
  : Math.ceil(bytes / 1000) + " KB";

function setupCard(card) {
  const id = card.dataset.game;
  card.append(document.getElementById("download").content.cloneNode(true));
  const details = card.querySelector("details");
  const summary = details.querySelector("summary");
  summary.title = "Offline options for " + card.querySelector("h3").textContent;
  summary.setAttribute("aria-label", summary.title);
  const label = card.querySelector(".package-status");
  const save = card.querySelector(".package-save");
  const remove = card.querySelector(".package-remove");
  const meter = card.querySelector("progress");
  let busy = false;
  let latest;

  function render(info) {
    latest = info;
    label.textContent = info.ready
      ? (info.update ? "Update available" : "Playable offline") + " · " + size(info.savedBytes)
      : "Online only · " + size(info.bytes);
    save.hidden = info.ready && !info.update;
    save.textContent = info.update ? "Update" : "Save offline";
    remove.hidden = !info.ready;
    save.disabled = !navigator.onLine;
    remove.disabled = false;
    summary.title = (info.update ? "Update available for " : "Offline options for ")
      + card.querySelector("h3").textContent;
    summary.setAttribute("aria-label", summary.title);
    card.dataset.saved = String(info.ready);
    card.dataset.update = String(info.update);
    card.querySelector(".play").setAttribute("aria-disabled", String(!navigator.onLine && !info.ready));
  }

  async function refresh() {
    if (busy) return;
    try {
      render(await packageRequest("status", id));
    } catch {
      label.textContent = "Offline storage unavailable";
      save.disabled = true;
      remove.disabled = true;
    }
  }

  async function change(action) {
    if (busy) return;
    busy = true;
    save.disabled = remove.disabled = true;
    meter.hidden = action !== "save";
    meter.value = 0;
    label.textContent = action === "save" ? "Preparing download…" : "Removing offline files…";
    try {
      if (action === "save") navigator.storage?.persist?.().catch(() => {});
      render(await packageRequest(action, id, ({ done, total }) => {
        meter.value = done / total;
        label.textContent = "Downloading · " + Math.round(done / total * 100) + "%";
      }));
    } catch {
      try { render(await packageRequest("status", id)); } catch { /* Keep previous controls. */ }
      label.textContent = action === "save" ? "Download failed. Try again." : "Could not remove. Try again.";
      save.disabled = !navigator.onLine;
      remove.disabled = false;
    } finally {
      meter.hidden = true;
      busy = false;
    }
  }

  details.addEventListener("toggle", () => {
    if (details.open) for (const other of document.querySelectorAll(".package-controls[open]")) {
      if (other !== details) other.open = false;
    }
  });
  details.addEventListener("keydown", event => {
    if (event.key === "Escape") { details.open = false; summary.focus(); }
  });
  save.addEventListener("click", () => change("save"));
  remove.addEventListener("click", () => change("remove"));
  card.querySelector(".play").addEventListener("click", event => {
    if (!navigator.onLine && !latest?.ready) {
      event.preventDefault();
      label.textContent = "Connect to the internet to download this game.";
      details.open = true;
    }
  });
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  window.addEventListener("pageshow", refresh);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
  refresh();
}

for (const card of cards) setupCard(card);
