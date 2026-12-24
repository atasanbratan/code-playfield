import { el, image, button, row } from "./dom.js";
import { COLORS, NAMES } from "../model/board.js";
import { levels } from "../model/levels.js";
import { guardianStage, giftAvailable, stars } from "../model/progression.js";
import { trialState } from "../model/trials.js";

const runeIcons = { F: "fire", W: "water", L: "life", M: "moon", S: "sun" };
const spellNames = { F: "Eye of Fire", W: "Spiral of Water", L: "Seed of Life",
  M: "Moon of Time", S: "Solar Disc" };

function stat(label) {
  const box = el("div", "stat");
  const number = el("strong", "", "0");
  box.append(el("span", "", label), number);
  return { box, number };
}

export function hud(game, actions, profile) {
  const level = levels[game.level - 1];
  const side = el("section", "side");
  const owl = image("guardian/owl", "", "owl " + guardianStage(profile).name.toLowerCase());
  if (game.level === 20 || game.level === 30) {
    owl.src = "./assets/guardian/" + (game.level === 20 ? "serpent" : "colossus") + ".svg";
    owl.alt = trialState(game).name;
  }
  const heading = el("div", "chamber");
  const name = el("h1", "", level.name);
  name.tabIndex = -1;
  heading.append(el("span", "kicker", "CHAMBER " + game.level + " / " + levels.length), name);
  const initialTrial = trialState(game);
  const health = el("div", "guardian-health " + (initialTrial?.color || ""));
  const healthFill = el("span");
  const healthLabel = el("span");
  if (initialTrial) {
    health.setAttribute("role", "progressbar");
    health.setAttribute("aria-label", initialTrial.name + " seals remaining");
    health.append(healthFill, healthLabel);
    heading.append(health);
  }
  const score = stat("SCORE"), goal = stat(game.goal === "any" ? "GEMS" : NAMES[game.goal].toUpperCase());
  const moves = stat("MOVES");
  const stats = el("div", "stats");
  stats.append(score.box, goal.box, moves.box);
  side.append(owl, heading, stats);

  const magic = el("section", "magic");
  const runes = el("div", "runes");
  const runeNodes = COLORS.map(value => {
    const node = el("div", "rune");
    const gem = image("board/" + runeIcons[value], spellNames[value]);
    node.append(gem, el("span", "rune-dot", ""));
    runes.append(node);
    return node;
  });
  const message = el("p", "message", "Match three gemstones. Repeat a color to awaken its rune.");
  message.setAttribute("role", "status");
  const eclipse = button("ECLIPSE", actions.eclipse, "eclipse");
  const fill = el("span", "eclipse-fill");
  const label = el("span", "eclipse-label");
  eclipse.replaceChildren(fill, label);
  const tools = row(button("Hint", actions.hint), button("Pause", actions.pause));
  const gift = button("Owl gift", actions.gift, "guardian-gift");
  if (stars(profile) >= 10) {
    tools.classList.add("gift-row");
    tools.append(gift);
  }
  magic.append(runes, message, eclipse, tools);

  function update(display = game) {
    gift.disabled = !giftAvailable(profile);
    gift.textContent = display.guardianUsed ? "Gift used" : "Owl gift";
    const trial = trialState(display);
    if (trial) {
      healthFill.style.width = ((1 - trial.fraction) * 100) + "%";
      health.setAttribute("aria-valuenow", String(Math.round((1 - trial.fraction) * 100)));
      healthLabel.textContent = trial.released ? "Guardian released" : trial.phases[trial.phase];
    }
    score.number.textContent = display.score.toLocaleString("en-US");
    goal.number.textContent = Math.min(display.progress, display.target) + "/" + display.target;
    moves.number.textContent = display.empowered ? display.empowered + " ✦" : String(display.moves);
    moves.box.classList.toggle("empowered", display.empowered > 0);
    runeNodes.forEach((node, i) => {
      node.classList.toggle("active", COLORS[i] === display.rune);
      node.querySelector(".rune-dot").textContent = COLORS[i] === display.rune ? "✦".repeat(display.streak) : "";
    });
    fill.style.width = (display.empowered ? display.empowered * 20 : display.energy) + "%";
    label.textContent = display.empowered ? "Eclipse • " + display.empowered + " FREE MOVES"
      : "Eclipse • " + display.energy + "%";
    eclipse.disabled = game.energy < 100 || game.empowered > 0 || game.status !== "playing";
    eclipse.classList.toggle("charged", !eclipse.disabled);
    document.body.classList.toggle("empowered-world", display.empowered > 0);
  }
  update();
  return { side, magic, message, update, owl, runeNodes, goal: goal.box };
}
