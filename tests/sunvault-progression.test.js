import { test } from "node:test";
import assert from "node:assert/strict";
import { fresh, start, load, save, tally } from "../games/sunvault/src/model/progress.js";
import { newGame } from "../games/sunvault/src/model/game.js";
import { matches, legalMoves } from "../games/sunvault/src/model/matches.js";
import { chooseStyle, styleOf, guardianStage, restorations, restored, collection, useGift, stars }
  from "../games/sunvault/src/model/progression.js";
import { trialState } from "../games/sunvault/src/model/trials.js";
const wins = n => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 100 + i]));

test("old ten-chamber saves unlock chamber 11 without losing progress", () => {
  const old = { wins: wins(10), unlocked: 10, spells: ["Eye of Fire"], settings: { sound: false } };
  const profile = load({ getItem: () => JSON.stringify(old) });
  assert.equal(profile.unlocked, 11);
  assert.deepEqual(profile.wins, old.wins);
  assert.deepEqual(profile.spells, old.spells);
  assert.equal(profile.settings.sound, false);
  assert.ok(start(profile, 11));
});

test("unique victories grant restoration milestones and exactly one artifact apiece", () => {
  const profile = fresh();
  profile.wins = wins(10);
  assert.equal(stars(profile), 10);
  assert.equal(restorations.filter(site => restored(profile, site)).length, 3);
  assert.equal(collection(0, profile).items.filter(item => item.found).length, 5);
  assert.equal(collection(2, profile).items.filter(item => item.found).length, 0);
  assert.equal(chooseStyle(profile, "fountain", "azure"), true);
  assert.equal(chooseStyle(profile, "library", "azure"), false);
  assert.equal(styleOf(profile, "fountain"), "azure");
  profile.active = newGame(10);
  profile.active.status = "won";
  profile.active.score = 900;
  tally(profile);
  assert.equal(stars(profile), 10);
  assert.equal(profile.active.firstClear, false);
  let value;
  save(profile, { setItem: (_, data) => { value = data; } });
  assert.equal(styleOf(load({ getItem: () => value }), "fountain"), "azure");
});

test("later guardian stages grant improving, one-use gifts without spending moves", () => {
  for (const [count, stage, size] of [[10, "Enchanted", 1], [20, "Ascended", 1], [30, "Celestial", 2]]) {
    const profile = fresh();
    profile.wins = wins(count);
    profile.active = newGame(11);
    const budget = profile.active.moves;
    assert.equal(guardianStage(profile).name, stage);
    const result = useGift(profile);
    assert.equal(result.length, size);
    assert.equal(profile.active.moves, budget);
    assert.equal(profile.active.board[result[0]].endsWith(count >= 20 ? "p" : "h"), true);
    assert.equal(matches(profile.active.board).length, 0);
    assert.ok(legalMoves(profile.active.board).length);
    assert.equal(useGift(profile), null);
  }
});

test("all three guardian trials reflect actual objective damage and remaining health", () => {
  for (const id of [10, 20, 30]) {
    const game = newGame(id);
    assert.equal(trialState(game).phase, 0);
    game.progress = Math.ceil(game.target * .7);
    assert.equal(trialState(game).phase, 2);
    game.progress = game.target; game.status = "won";
    assert.equal(trialState(game).remaining, 0);
    assert.equal(trialState(game).released, true);
  }
});
