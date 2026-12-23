import { readRecent } from "./recent-history.js";

const section = document.getElementById("recent-games");
const list = document.getElementById("recent-list");
const cards = new Map([...document.querySelectorAll(".game-card[data-game]")].map(card => [card.dataset.game, card]));
const dateLabel = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });

function relativeDate(time) {
  const date = new Date(time);
  return date.toDateString() === new Date().toDateString() ? "Today" : dateLabel.format(date);
}

function recentCard(record, card, first) {
  const sourceLink = card.querySelector(".play");
  const link = document.createElement("a");
  link.href = sourceLink.href;
  const theme = card.classList.contains("orbital") ? "orbital" : card.classList.contains("lake") ? "lake" : "";
  link.className = "recent-card " + theme;
  link.dataset.recent = record.id;

  const icon = card.querySelector(".game-identity img").cloneNode();
  const copy = document.createElement("span");
  copy.className = "recent-copy";
  const name = document.createElement("strong");
  name.textContent = card.querySelector("h3").textContent;
  const detail = document.createElement("small");
  link.dataset.detail = (first ? "Last played · " : "") + relativeDate(record.time);
  detail.textContent = link.dataset.detail;
  copy.append(name, detail);
  const arrow = document.createElement("span");
  arrow.className = "recent-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "→";
  link.append(icon, copy, arrow);

  link.addEventListener("click", event => {
    if (!navigator.onLine && card.dataset.saved !== "true") {
      event.preventDefault();
      updateAvailability(link);
    }
  });
  updateAvailability(link);
  return link;
}

function render() {
  const records = readRecent().filter(record => cards.has(record.id));
  const links = records.map((record, index) => recentCard(record, cards.get(record.id), index === 0));
  list.replaceChildren(...links);
  section.hidden = links.length === 0;
}

function updateAvailability(link) {
  const unavailable = !navigator.onLine && cards.get(link.dataset.recent).dataset.saved !== "true";
  link.setAttribute("aria-disabled", String(unavailable));
  link.querySelector("small").textContent = unavailable ? "Connect to play" : link.dataset.detail;
}

function refreshAvailability() {
  for (const link of list.children) updateAvailability(link);
}

const observer = new MutationObserver(refreshAvailability);
for (const card of cards.values()) observer.observe(card, { attributes: true, attributeFilter: ["data-saved"] });
window.addEventListener("pageshow", render);
window.addEventListener("online", refreshAvailability);
window.addEventListener("offline", refreshAvailability);
window.addEventListener("storage", render);
document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
render();
