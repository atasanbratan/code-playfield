import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { LEVELS, pairCount } from "../games/lake-and-laurel/src/model/catalog.js";
import { REWARDS, STYLES, PROJECTS, rewardArt, styleArt, projectStatus }
  from "../games/lake-and-laurel/src/model/garden.js";
import { newState, restore, finishRound, nextLevel, openRound } from "../games/lake-and-laurel/src/model/progress.js";
import { createRound, validRound } from "../games/lake-and-laurel/src/model/round.js";
import { dailyFace, dailyGift, openDaily, openGift, shiftDate } from "../games/lake-and-laurel/src/model/daily.js";

const solved = round => ({ ...round, matched: [...round.order], selected: null });
const finishLevel = (state, mode, level) => finishRound(state, solved(openRound(state, mode, level)));

test("fifty levels earn twenty upgrades exactly once, in either mode", () => {
  const state = newState();
  for (let level = 1; level <= LEVELS; level++) finishLevel(state, level % 2 ? "classic" : "memory", level);
  assert.equal(LEVELS, 50);
  assert.deepEqual(state.rewards, REWARDS.map(reward => reward.id));
  assert.equal(REWARDS.length, 20);
  for (let level = 1; level <= LEVELS; level++) {
    assert.equal(finishLevel(state, "classic", level)?.reward ?? null, null);
  }
  assert.equal(new Set(state.rewards).size, 20);
});

test("a save from the thirty-level prototype keeps everything and receives its missed upgrades", () => {
  const old = { classic: { completed: Array.from({ length: 30 }, (_, i) => i + 1) }, memory: { completed: [1, 2] },
    rewards: ["roses", "bench", "cat", "fountain"], discoveries: ["poppy"], settings: { largeText: true } };
  const state = restore(old);
  assert.equal(state.stars, 32);
  assert.equal(state.puzzles, 32);
  assert.deepEqual(state.rewards, REWARDS.filter(reward => reward.level <= 30).map(reward => reward.id));
  assert.equal(nextLevel(state, "classic"), 31);
  assert.equal(state.settings.largeText, true);
});

test("choices, cat name, gifts and project progress survive a reload; bad values do not", () => {
  const state = newState();
  Object.assign(state, { puzzles: 12, visits: ["2026-12-26"], catName: "Mia" });
  Object.assign(state.choices, { roses: "gold", cat: "grey", fountain: "flowers" });
  assert.deepEqual(restore(JSON.parse(JSON.stringify(state))), state);
  const bad = restore({ choices: { roses: "toString" }, visits: ["x", 4],
    catName: "  A   very long cat name indeed " });
  assert.equal(bad.choices.roses, "pink");
  assert.deepEqual(bad.visits, []);
  assert.equal(bad.catName, "A very long ca");
  assert.deepEqual(restore({ choices: null, visits: null, rewards: 5, puzzles: -1 }), newState());
});

test("every upgrade, choice and project has its artwork", async () => {
  const names = [...REWARDS.map(rewardArt).filter(Boolean), ...PROJECTS.map(project => project.art),
    ...["roses", "cat", "fountain"].flatMap(id => Object.keys(STYLES[id].options).map(choice => styleArt(id, choice)))];
  for (const coat of Object.keys(STYLES.cat.options)) names.push("cat-" + coat + "-asleep");
  await Promise.all(names.map(name => access("games/lake-and-laurel/art/" + name + ".webp")));
});

test("each finished puzzle grows the project and replays count too", () => {
  const state = newState();
  for (let i = 0; i < 6; i++) finishLevel(state, "classic", 1);
  assert.equal(state.stars, 1);
  const status = projectStatus(state.puzzles);
  assert.deepEqual([status.finished, status.step, status.current.id], [1, 1, "ladybug"]);
  assert.equal(projectStatus(35).bouquets, 1);
});

test("daily gifts and covers are deterministic; a gift opens once and never expires a streak", () => {
  const state = newState(), date = "2026-12-26";
  assert.equal(openGift(state, date), dailyGift(date));
  assert.equal(openGift(state, date), null);
  assert.deepEqual(state.visits, [date]);
  assert.ok(openDaily(newState(), date).order.includes(dailyFace(date) + ":0"));
  assert.equal(shiftDate("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftDate("2026-12-31", 1), "2027-01-01");
});

test("a finished chapter keeps offering levels, and boards up to twelve pairs are valid", () => {
  const state = newState();
  for (let level = 1; level <= LEVELS; level++) finishLevel(state, "classic", level);
  const seen = new Set();
  for (let i = 0; i < LEVELS; i++) { seen.add(nextLevel(state, "classic")); state.puzzles++; }
  assert.equal(seen.size, LEVELS);
  assert.equal(pairCount(50), 10);
  for (const level of [1, 50]) assert.ok(validRound(createRound("memory", level, "expert", 9), "memory"));
});
