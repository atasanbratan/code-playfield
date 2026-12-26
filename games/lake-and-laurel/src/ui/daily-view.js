import { faceUrl, nameOf } from "../model/catalog.js";
import { dailyFace, localDate, shiftDate } from "../model/daily.js";
import { el, button, image, title } from "./dom.js";

const PAGE_DAYS = 12;

function dayCard(state, actions, date, today) {
  const [year, month, day] = date.split("-").map(Number);
  const when = new Date(year, month - 1, day);
  const done = state.daily[date]?.completed === true, face = dailyFace(date);
  const card = button("", () => actions.playDaily(date, done), "day-card" + (done ? " done" : ""));
  card.append(image(faceUrl(face)), el("span", "", date === today ? "Today"
    : when.toLocaleDateString("en", { day: "numeric", month: "short" })));
  if (done) card.append(el("span", "day-star", "★"));
  card.setAttribute("aria-label", when.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" })
    + (done ? ", " + nameOf(face) + ", completed, play again" : ", new puzzle"));
  return card;
}

export function dailyView(state, actions, page = 0) {
  const screen = el("section", "settings-view daily-view paged-view");
  const today = localDate(), done = state.daily[today]?.completed;
  screen.append(title("Daily Puzzle", button("Home", actions.home)));
  const panel = el("div", "cream daily-panel paged-panel");
  panel.append(button(done ? "Play today again" : "Play today's puzzle", () => actions.playDaily(today, done), "gold"));
  const grid = el("div", "day-grid");
  for (let i = 0; i < PAGE_DAYS; i++) {
    grid.append(dayCard(state, actions, shiftDate(today, -(page * PAGE_DAYS + i)), today));
  }
  const total = Object.values(state.daily).filter(entry => entry.completed).length;
  const nav = el("div", "button-row page-nav");
  const newer = button("Newer", () => actions.daily(page - 1));
  newer.disabled = page === 0;
  nav.append(button("Older", () => actions.daily(page + 1)), newer);
  panel.append(grid, el("p", "small-note", total ? total + " collected. Every day stays open for you."
    : "Finish a day to colour its picture. Every day stays open."), nav);
  screen.append(panel);
  return screen;
}
