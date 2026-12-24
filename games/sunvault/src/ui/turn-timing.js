export const normalTiming = Object.freeze({
  swap: 140, portal: 320, anticipation: 60, spellLead: 140, clear: 150, landing: 55
});

export function fallTime(rows) {
  return rows > 0 ? Math.min(290, 120 + 60 * Math.sqrt(rows)) : 0;
}

export function turnTimeline(result, speed = 1) {
  const beats = [];
  let at = 0;
  const beat = (phase, duration = 0, wave = null) => {
    beats.push({ phase, at: at * speed, duration: duration * speed, wave });
    at += duration;
  };
  if (result.portal) {
    beat("swap", normalTiming.portal / 2);
    beat("portalArrive", normalTiming.portal / 2);
  } else beat("swap", normalTiming.swap);
  for (const wave of result.waves) {
    const rapid = wave.depth >= 6 ? .75 : wave.depth >= 4 ? .85 : 1;
    const spell = wave.depth === 1 && (result.magic || result.fusion || result.last);
    beat("prepare", (spell ? normalTiming.spellLead : normalTiming.anticipation) * rapid, wave);
    beat("impact", normalTiming.clear * rapid, wave);
    const rows = Math.max(0, ...wave.drops.map(drop => drop.rows));
    beat("fall", fallTime(rows), wave);
    beat("land", rows ? normalTiming.landing : 0, wave);
  }
  beat("final");
  return { beats, total: at * speed };
}

// One elapsed-time clock, independent of refresh rate. Cancelling discards all unplayed beats.
export function turnClock(beats, dispatch, clock = globalThis) {
  const now = () => clock.performance.now();
  const start = now();
  let cursor = 0, frame = 0, stopped = false;
  function tick(time) {
    if (stopped) return;
    const elapsed = Math.max(0, time - start);
    while (!stopped && cursor < beats.length && beats[cursor].at <= elapsed) {
      const beat = beats[cursor++];
      dispatch(beat, elapsed - beat.at);
    }
    if (!stopped && cursor < beats.length) frame = clock.requestAnimationFrame(tick);
  }
  // Delay-free first beat, even when the next frame is late.
  tick(start);
  return { stop() { stopped = true; clock.cancelAnimationFrame(frame); } };
}
