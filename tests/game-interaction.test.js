import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";

const stylesheet = "pwa/game-interaction.css";

test("every game uses the shared non-selectable interaction policy", async () => {
  const games = await readdir("games", { withFileTypes: true });
  for (const game of games.filter(entry => entry.isDirectory())) {
    const html = await readFile(`games/${game.name}/index.html`, "utf8");
    assert.match(html, /href="\.\.\/\.\.\/pwa\/game-interaction\.css"/, game.name);
  }
  const css = await readFile(stylesheet, "utf8");
  assert.match(css, /body\s*\{[^}]*-webkit-user-select:\s*none;[^}]*user-select:\s*none;/);
  assert.match(css, /textarea[^}]*user-select:\s*text;/);
  const precache = await readFile("pwa/precache.js", "utf8");
  assert.ok(precache.includes('"' + stylesheet + '"'));
});
