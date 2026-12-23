import { artUrl, faceUrl, nameOf, LEVELS } from "../model/catalog.js";
import { localDate } from "../model/daily.js";
import { faceOf } from "../model/round.js";
import { el, button, image, divider, title } from "./dom.js";

export function rewardView(round, earned, state, actions, date) {
  const screen = el("section", "reward-view");
  const panel = el("div", "cream reward-panel");
  const heading = round.mode === "daily" ? "Daily puzzle complete!" : "Level " + round.level + " complete!";
  const reward = earned?.reward;
  const face = faceOf(round.matched.at(-1) || round.order[0]);
  const reveal = el("div", "reward-reveal");
  reveal.append(image(reward ? artUrl(reward.id) : faceUrl(face), reward ? reward.title : nameOf(face), "reward-art"));
  for (let i = 0; i < 5; i++) {
    const petal = el("span", "reward-petal", "✦");
    petal.style.setProperty("--index", i);
    petal.setAttribute("aria-hidden", "true");
    reveal.append(petal);
  }
  panel.append(el("h1", "", heading), divider(), reveal);
  panel.append(el("h2", "", reward ? reward.message : "A beautiful little moment, all yours."));
  panel.append(el("p", "", earned ? "★ One star earned · " + state.stars + " total"
    : "Puzzle replayed · no duplicate reward"));
  const actionsRow = el("div", "button-row");
  if (round.mode === "daily") actionsRow.append(button("Play again", () => actions.playDaily(date, true), "gold"));
  else if (round.level < LEVELS) {
    actionsRow.append(button("Play level " + (round.level + 1),
      () => actions.play(round.mode, round.level + 1), "gold"));
  } else actionsRow.append(button("Choose a level", () => actions.levels(round.mode), "gold"));
  actionsRow.append(button("Visit garden", actions.garden));
  panel.append(actionsRow);
  screen.append(panel);
  return screen;
}

export function dailyView(state, actions) {
  const screen = el("section", "settings-view");
  screen.append(title("Daily Puzzle", button("Home", actions.home)));
  const panel = el("div", "cream settings-panel");
  const today = localDate();
  const input = el("input");
  input.type = "date";
  input.value = today;
  input.max = today;
  panel.append(el("h2", "", "A little joy every day"));
  panel.append(el("p", "", "A new seeded four-pair puzzle each day. Revisit any missed date, "
    + "with no timer or streak penalty."));
  const label = el("label", "daily-label", "Choose a date");
  label.append(input);
  panel.append(label, button("Play daily puzzle", () => {
    if (input.value && input.validity.valid && input.value <= today) actions.playDaily(input.value);
  }, "gold"));
  const completed = Object.values(state.daily).filter(entry => entry.completed).length;
  panel.append(el("p", "small-note", completed + " daily puzzles complete"));
  screen.append(panel);
  return screen;
}
