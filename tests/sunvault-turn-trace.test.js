import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, playMove } from "../games/sunvault/src/model/game.js";
import { legalMoves } from "../games/sunvault/src/model/matches.js";
import { fixed } from "../games/sunvault/src/model/board.js";
import { activateEclipse } from "../games/sunvault/src/model/magic.js";

function verifyWave(step) {
  const transfer = new Map(step.drops.map(drop => [drop.index, drop]));
  assert.equal(new Set(step.idsAfter).size, 64, "piece identities must be unique");
  for (const drop of step.drops) {
    const { index, sourceIndex, fromIndex, fresh, segmentTop, segmentBottom, rows, id, value } = drop;
    assert.equal(rows, (index - sourceIndex) / 8);
    assert.ok(rows > 0 && Number.isInteger(rows));
    assert.ok(index >= segmentTop && index <= segmentBottom);
    assert.equal(index % 8, segmentTop % 8);
    assert.equal(index % 8, (sourceIndex % 8 + 8) % 8);
    assert.equal(step.after[index], value);
    assert.equal(step.idsAfter[index], id);
    for (let i = segmentTop; i <= segmentBottom; i += 8) assert.ok(!fixed(step.beforeFall[i]));
    if (fresh) {
      assert.equal(fromIndex, null);
      assert.ok(sourceIndex < segmentTop);
      assert.ok(!step.idsBefore.includes(id));
    } else {
      assert.equal(fromIndex, sourceIndex);
      assert.ok(sourceIndex >= segmentTop && sourceIndex <= segmentBottom);
      assert.equal(step.beforeFall[fromIndex], value);
      assert.equal(step.idsBeforeFall[fromIndex], id);
    }
  }
  for (let i = 0; i < 64; i++) {
    if (transfer.has(i)) continue;
    assert.equal(step.after[i], step.beforeFall[i]);
    assert.equal(step.idsAfter[i], step.idsBeforeFall[i]);
  }
}

function verifyTurn(game, pair) {
  const before = structuredClone(game);
  const turn = playMove(game, ...pair);
  assert.ok(turn);
  assert.deepEqual(turn.before, before.board);
  assert.deepEqual(turn.initialDamage, before.damage);
  assert.equal(turn.swappedIds[pair[0]], turn.beforeIds[pair[1]]);
  assert.equal(turn.swappedIds[pair[1]], turn.beforeIds[pair[0]]);
  let ids = turn.swappedIds, board = turn.swapped, damage = turn.initialDamage;
  for (const wave of turn.waves) {
    assert.deepEqual(wave.before, board);
    assert.deepEqual(wave.idsBefore, ids);
    assert.deepEqual(wave.beforeDamage, damage);
    verifyWave(wave);
    assert.equal(wave.hudAfter.progress - wave.hudBefore.progress, wave.delta.progress);
    assert.equal(wave.hudAfter.score - wave.hudBefore.score, wave.delta.score);
    assert.equal(wave.hudAfter.energy - wave.hudBefore.energy, wave.delta.energy);
    board = wave.after; ids = wave.idsAfter; damage = wave.damage;
  }
  for (const key of ["progress", "score", "energy"]) {
    assert.equal(turn.delta[key], game[key] - before[key]);
    assert.equal(turn.waves.reduce((sum, wave) => sum + wave.delta[key], 0), turn.delta[key]);
  }
  assert.deepEqual(turn.final, game.board);
  assert.deepEqual(turn.finalDamage, game.damage);
  assert.equal(new Set(turn.finalIds).size, 64);
  if (!turn.rearranged) assert.deepEqual(turn.finalIds, ids);
  assert.equal(turn.hudFinal.status, game.status);
  assert.ok(!Object.hasOwn(game, "finalIds"), "visual IDs must never enter save data");
  return turn;
}

test("every chamber's deterministic turn trace carries exact piece paths and HUD deltas", () => {
  for (let level = 1; level <= 30; level++) {
    const game = newGame(level);
    game.target = 100000;
    for (let turn = 0; turn < 10 && game.status === "playing"; turn++) {
      if (game.energy === 100) activateEclipse(game);
      verifyTurn(game, legalMoves(game.board)[0]);
    }
  }
});

test("actual portal transfer and blocker damage retain physical traces", () => {
  const game = newGame(9);
  for (const pair of [[35,43], [20,28], [2,10]]) verifyTurn(game, pair);
  const portal = verifyTurn(game, [4,59]);
  assert.equal(portal.portal, true);
  for (const i of [game.board.indexOf("P"), game.board.lastIndexOf("P")]) {
    assert.equal(portal.finalIds[i], portal.beforeIds[i]);
  }
  const boss = newGame(10);
  const waves = [[16,24], [32,40], [51,52]].flatMap(pair => verifyTurn(boss, pair).waves);
  assert.ok(waves.some(wave => wave.damaged.some(i => wave.beforeDamage[i] > wave.damage[i])));
  assert.ok(waves.some(wave => wave.cleared.some(i => wave.before[i] === "C")));
});
