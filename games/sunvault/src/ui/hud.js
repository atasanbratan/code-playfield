import { el, image, button, row } from "./dom.js";
import { COLORS, NAMES } from "../model/board.js";
import { levels } from "../model/levels.js";

const runeIcons = { F: "fire", W: "water", L: "life", M: "moon", S: "sun" };
const spellNames = { F: "Eye of Fire", W: "Spiral of Water", L: "Seed of Life",
  M: "Moon of Time", S: "Solar Disc" };

function stat(label) {
  const box = el("div", "stat");
  const number = el("strong", "", "0");
  box.append(el("span", "", label), number);
  return { box, number };
}

export function hud(game, actions) {
  const level = levels[game.level - 1];
  const side = el("section", "side");
  const owl = image("guardian/owl", "", "owl");
  const heading = el("div", "chamber");
  const name = el("h1", "", level.name);
  name.tabIndex = -1;
  heading.append(el("span", "kicker", "CHAMBER " + game.level + " / 10"), name);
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
  magic.append(runes, message, eclipse, tools);

  function update() {
    score.number.textContent = game.score.toLocaleString("en-US");
    goal.number.textContent = Math.min(game.progress, game.target) + "/" + game.target;
    moves.number.textContent = game.empowered ? game.empowered + " ✦" : String(game.moves);
    moves.box.classList.toggle("empowered", game.empowered > 0);
    runeNodes.forEach((node, i) => {
      node.classList.toggle("active", COLORS[i] === game.rune);
      node.querySelector(".rune-dot").textContent = COLORS[i] === game.rune ? "✦".repeat(game.streak) : "";
    });
    fill.style.width = (game.empowered ? game.empowered * 20 : game.energy) + "%";
    label.textContent = game.empowered ? "Eclipse • " + game.empowered + " FREE MOVES"
      : "Eclipse • " + game.energy + "%";
    eclipse.disabled = game.energy < 100 || game.empowered > 0 || game.status !== "playing";
    eclipse.classList.toggle("charged", !eclipse.disabled);
    document.body.classList.toggle("empowered-world", game.empowered > 0);
  }
  update();
  return { side, magic, message, update, owl };
}
