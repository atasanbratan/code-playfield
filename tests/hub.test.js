import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { distance } from "../pwa/arrow-navigation.js";

test("every game has one hub card, a playable URL, artwork and offline controls", async () => {
  const html = await readFile("index.html", "utf8");
  const ids = Object.keys(JSON.parse(await readFile("tools/game-dependencies.json", "utf8")));
  const cards = [...html.matchAll(/data-game="([^"]+)" data-genre="([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.deepEqual(cards.map(card => card[1]).sort(), ids.sort());
  for (const [, id, genre, content] of cards) {
    assert.ok(html.includes(">" + genre + "</button>"));
    assert.ok(content.includes('href="./games/' + id + '/"'));
    assert.match(content, /class="game-identity"/);
    for (const [, file] of content.matchAll(/<img src="([^"]+)"/g)) assert.ok((await readFile(file)).length);
  }
  assert.ok(html.includes('id="download"'));
  assert.ok(html.includes('href="./games/checkers-ai/#watch"'));
});

test("remote navigation favors the same column and excludes controls in the wrong direction", () => {
  const origin = { left: 20, top: 20, width: 10, height: 10 };
  const down = { ...origin, top: 60 };
  const diagonal = { ...origin, top: 50, left: 45 };
  assert.equal(distance(origin, down, "ArrowUp"), Infinity);
  assert.ok(distance(origin, down, "ArrowDown") < distance(origin, diagonal, "ArrowDown"));
});

test("offline management overlays never expand a card's grid row", async () => {
  const css = await readFile("assets/hub/offline-games.css", "utf8");
  const cards = await readFile("assets/hub/game-card.css", "utf8");
  const js = await readFile("pwa/game-cards.js", "utf8");
  assert.match(css, /\.package-controls > div \{[^}]*position: absolute;/);
  assert.match(css, /\[data-update=true\][^{}]*summary::after \{[^}]*content: "Update"/);
  assert.match(cards, /\.game-grid \{[^}]*align-items: stretch;/);
  assert.doesNotMatch(js, /if\s*\(info\.update\)[^\n]*\.open\s*=\s*true/);
  assert.match(js, /event\.key === "Escape"/);
});
