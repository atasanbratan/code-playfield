import { artUrl, faceUrl, nameOf, LEVELS } from "../model/catalog.js";
import { REWARDS, rewardArt } from "../model/garden.js";
import { faceOf } from "../model/round.js";
import { el, button, image, divider } from "./dom.js";
import { lanterns } from "./lanterns.js";
import { projectJustBuilt, projectLine } from "./project-line.js";

const WARM_WORDS = ["A beautiful little moment, all yours.", "Your garden feels a little brighter.",
  "Lovely. The lake is smiling back.", "Calm hands, clear eyes. Well done.", "One more flower opens for you."];

function rewardPicture(reward, built, face) {
  const reveal = el("div", "reward-reveal");
  const rays = el("div", "reward-rays");
  rays.setAttribute("aria-hidden", "true");
  reveal.append(rays);
  if (reward && !rewardArt(reward)) {
    const lamps = lanterns();
    lamps.setAttribute("class", "reward-art reward-lamps lit");
    reveal.append(lamps);
  } else {
    const [source, name] = reward ? [artUrl(rewardArt(reward)), reward.title]
      : built ? [artUrl(built.art), built.title] : [faceUrl(face), nameOf(face)];
    reveal.append(image(source, name, "reward-art"));
  }
  return reveal;
}

function rewardButtons(round, planted, actions, date) {
  const row = el("div", "button-row");
  const next = round.mode === "daily" ? button("Play again", () => actions.playDaily(date, true))
    : round.level < LEVELS ? button("Play level " + (round.level + 1), () => actions.play(round.mode, round.level + 1))
      : button("Choose a level", () => actions.levels(round.mode));
  const garden = button(planted.length ? "See it in your garden" : "Visit garden", () => actions.garden(planted));
  // The next thing worth doing is always the golden button, and always first.
  if (planted.length) row.append(garden, next);
  else row.append(next, garden);
  row.firstChild.classList.add("gold");
  return row;
}

export function rewardView(round, earned, state, actions, date) {
  const screen = el("section", "reward-view");
  const panel = el("div", "cream reward-panel");
  const reward = earned?.reward, built = projectJustBuilt(state);
  const face = faceOf(round.matched.at(-1) || round.order[0]);
  panel.append(el("h1", "", round.mode === "daily" ? "Daily puzzle complete!" : "Level " + round.level + " complete!"),
    divider(), rewardPicture(reward, built, face));
  const words = reward?.message ?? (built ? "New in your garden: " + built.title + "."
    : WARM_WORDS[state.puzzles % WARM_WORDS.length]);
  panel.append(el("h2", "", words));
  const next = REWARDS.find(item => !state.rewards.includes(item.id));
  const ahead = !next ? "" : " · " + next.title + " at level " + next.level;
  panel.append(el("p", "", "★ " + state.stars + ahead), projectLine(state, true));
  panel.append(rewardButtons(round, [reward?.id, built?.id].filter(Boolean), actions, date));
  screen.append(panel);
  return screen;
}
