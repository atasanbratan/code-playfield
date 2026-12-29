import { enableArrows } from "../../pwa/arrow-navigation.js";

enableArrows();
const search = document.getElementById("search");
const filters = document.getElementById("filters");
const cards = [...document.querySelectorAll(".game-card")];
const update = document.getElementById("update-feature");
const featured = document.querySelector(".checkers");
update.onclick = () => {
  filters.firstElementChild.click();
  featured.querySelector("details").open = true;
  featured.scrollIntoView({ block: "center" });
  featured.querySelector(".package-save").focus({ preventScroll: true });
};
const empty = document.getElementById("empty");
let filter = "All";

function refresh() {
  const query = search.value.trim().toLowerCase();
  update.hidden = featured.dataset.update !== "true" || !navigator.onLine;
  let count = 0;
  for (const card of cards) {
    const match = filter === "Offline" ? card.dataset.saved === "true"
      : filter === "All" || card.dataset.genre === filter;
    const title = card.querySelector(".game-identity").textContent.toLowerCase();
    card.hidden = !match || !title.includes(query);
    if (!card.hidden) count++;
  }
  document.querySelector(".hero").hidden = Boolean(query);
  document.getElementById("recent-games").classList.toggle("searching", Boolean(query));
  document.getElementById("count").textContent = count;
  empty.hidden = count > 0;
  empty.textContent = filter === "Offline" && !query
    ? "Open the download menu on a game to save it here." : "No games match. Try another title or category.";
}

filters.addEventListener("click", event => {
  const selected = event.target.closest("button");
  if (!selected) return;
  filter = selected.textContent;
  for (const button of filters.children) button.setAttribute("aria-pressed", String(button === selected));
  refresh();
});
search.addEventListener("input", refresh);
document.addEventListener("keydown", event => {
  if (event.key === "/" && !event.ctrlKey && !event.metaKey && event.target !== search) {
    event.preventDefault();
    search.focus();
  }
});
const observer = new MutationObserver(refresh);
for (const card of cards) observer.observe(card, { attributes: true, attributeFilter: ["data-saved", "data-update"] });
refresh();
