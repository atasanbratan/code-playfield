// Original diegetic sound cues; direction follows the closest actual spider.
// No external samples: low triangle double-pulse and filtered noise.
export function dangerCue(voices, step, time, danger, pan) {
  if (danger > .32) {
    const interval = danger > .75 ? 4 : 8;
    if (step % interval === 0) {
      const volume = .025 + danger * .066;
      voices.tone(38, time, .13, volume, "triangle", 27);
      voices.tone(35, time + .155, .12, volume * .62, "triangle", 24);
    }
    if (step % 4 === 1) {
      voices.hiss(time, .055, .03 * danger, 2200, pan);
      voices.hiss(time + .09, .045, .021 * danger, 3020, pan);
    }
  }
  if (step % 32 === 21 && danger < .58) {
    const side = step % 64 === 21 ? -.7 : .7;
    voices.tone(77, time, .11, .022, "sine", 62, side);
    voices.tone(62, time + .21, .11, .009, "sine", 59, side);
    voices.hiss(time, .035, .009, 1400, side);
  }
}

export function closestPan(game) {
  let nearest = null, distance = Infinity;
  for (const spider of game.spiders) {
    const length = Math.hypot(spider.x - game.player.x, spider.y - game.player.y);
    if (length < distance) { nearest = spider; distance = length; }
  }
  return nearest ? Math.max(-.85, Math.min(.85, (nearest.x - game.player.x) / 48)) : 0;
}
