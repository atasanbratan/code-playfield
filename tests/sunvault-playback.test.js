import { test } from "node:test";
import assert from "node:assert/strict";
import { fallTime, turnTimeline, turnClock } from "../games/sunvault/src/ui/turn-timing.js";

const result = { portal: false, waves: [1, 2].map(depth => ({ depth, drops: [{ rows: 1 }] })) };

function rafClock() {
  let now = 0, next = 0;
  const frames = new Map();
  return {
    performance: { now: () => now },
    requestAnimationFrame(fn) { frames.set(++next, fn); return next; },
    cancelAnimationFrame(id) { frames.delete(id); },
    advance(time) {
      now = time;
      const pending = [...frames.values()];
      frames.clear();
      for (const fn of pending) fn(now);
    },
    pending: () => frames.size
  };
}

test("reference two-wave turn uses 140ms swap, ordered clear and physical falls", () => {
  assert.equal(fallTime(0), 0);
  assert.equal(fallTime(1), 180);
  assert.equal(fallTime(9), 290);
  const { beats, total } = turnTimeline(result);
  assert.equal(total, 1030);
  assert.deepEqual(beats.map(x => [x.phase, x.at]), [
    ["swap", 0], ["prepare", 140], ["impact", 200], ["fall", 350], ["land", 530],
    ["prepare", 585], ["impact", 645], ["fall", 795], ["land", 975], ["final", 1030]
  ]);
  assert.equal(turnTimeline(result, .65).total, 669.5);
  assert.equal(turnTimeline({ ...result, portal: true }).total, 1210);
});

test("30, 60 and 120fps clocks dispatch each effect once and finish in order", () => {
  const timeline = turnTimeline(result);
  for (const fps of [30, 60, 120]) {
    const clock = rafClock(), seen = [];
    turnClock(timeline.beats, beat => seen.push(beat.phase), clock);
    for (let time = 1000 / fps; time < 1200; time += 1000 / fps) clock.advance(time);
    assert.deepEqual(seen, timeline.beats.map(beat => beat.phase));
    assert.equal(clock.pending(), 0);
  }
});

test("fast-forward cancellation discards unplayed beats and stops the clock", () => {
  const timeline = turnTimeline(result);
  const clock = rafClock(), seen = [];
  const timer = turnClock(timeline.beats, beat => seen.push(beat.phase), clock);
  clock.advance(160);
  timer.stop();
  clock.advance(1200);
  assert.deepEqual(seen, ["swap", "prepare"]);
  assert.equal(clock.pending(), 0);
});

test("a delayed frame does not duplicate events", () => {
  const timeline = turnTimeline(result);
  const clock = rafClock(), seen = [];
  turnClock(timeline.beats, beat => seen.push(beat.phase), clock);
  clock.advance(900);
  clock.advance(1300);
  clock.advance(1400);
  assert.deepEqual(seen, timeline.beats.map(beat => beat.phase));
});
