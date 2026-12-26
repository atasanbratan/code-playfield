import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SONGS, pitch, puzzleTune } from "../games/lake-and-laurel/src/audio/songs.js";
import { FACE_IDS, LEVELS } from "../games/lake-and-laurel/src/model/catalog.js";
import { PROJECTS, REWARDS } from "../games/lake-and-laurel/src/model/garden.js";
import { NOTES } from "../games/lake-and-laurel/src/model/notes.js";
import { boardShape } from "../games/lake-and-laurel/src/ui/board-shape.js";
import { LAYOUT } from "../games/lake-and-laurel/src/ui/garden-layout.js";
import { lightAt } from "../games/lake-and-laurel/src/ui/light.js";
import { step, petal, butterfly } from "../games/lake-and-laurel/src/ui/particles.js";

test("every puzzle phrase has one note per pair and resolves on the home note", () => {
  for (let level = 1; level <= LEVELS; level++) {
    for (const pairs of [3, 4, 6, 8, 10, 12]) {
      const tune = puzzleTune(level, pairs);
      assert.equal(tune.length, pairs);
      assert.equal(tune.at(-1), pitch("C5"));
      assert.ok(tune.every(Number.isFinite));
    }
  }
});

test("songs have a melody bar for every chord bar and never overfill three beats", () => {
  for (const song of Object.values(SONGS)) {
    assert.equal(song.melody.length, song.chords.length);
    assert.ok(song.chords.every(chord => chord.length === 3));
    for (const bar of song.melody) assert.ok(bar.every(note => note.beat + note.length <= 3));
  }
});

test("each board size fills its grid without a spare row", () => {
  for (const count of [6, 8, 12, 16, 20, 24]) {
    for (const columns of Object.values(boardShape(count))) {
      assert.ok(Math.ceil(count / columns) * columns - count < columns);
      assert.ok(columns >= 2 && columns <= 8);
    }
  }
});

test("everything the player can restore has a place in both orientations, and every picture a note", () => {
  for (const { id } of [...REWARDS, ...PROJECTS]) {
    if (["cat", "lanterns"].includes(id)) continue;
    assert.ok(LAYOUT[id], id);
    assert.equal(LAYOUT[id].portrait.length, LAYOUT[id].landscape.length, id);
  }
  assert.deepEqual(Object.keys(NOTES).sort(), [...FACE_IDS].sort());
});

test("garden light follows the clock unless the player chose one", () => {
  assert.deepEqual([4, 7, 12, 18, 22].map(hour => lightAt("clock", hour)),
    ["evening", "morning", "day", "golden", "evening"]);
  assert.equal(lightAt("day", 23), "day");
});

test("every particle ends, so the celebration layer always goes idle", () => {
  for (const item of [petal(10, 10), butterfly(400, 800, 0.5)]) {
    let frames = 0;
    while (step(item, 1 / 60) && frames < 2000) frames++;
    assert.ok(frames < 700);
  }
});

test("a wrong pair shakes without being dealt in a second time", () => {
  const css = readFileSync(new URL("../games/lake-and-laurel/styles/board.css", import.meta.url), "utf8");
  assert.match(css, /\.tile\.incorrect \{ animation: var\(--deal\), gentle-shake/);
});
