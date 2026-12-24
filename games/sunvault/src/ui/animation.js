import { cue } from "./audio.js";
import { turnStage } from "./turn-stage.js";
import { turnEffects } from "./turn-effects.js";
import { turnTimeline, turnClock } from "./turn-timing.js";

export function animator(view, settings) {
  const stage = turnStage(view);
  const motion = () => settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speed = () => settings.fast ? .65 : 1;
  const effects = turnEffects(view, speed);
  let active = null, clock = null;

  function finishTurn(feedback = true) {
    if (!active) return;
    clock?.stop();
    clock = null;
    const { result, onBeat, impacts } = active;
    if (feedback && !impacts && result.waves.length) {
      const wave = result.waves[0];
      effects.impact(wave);
      cue(settings, "match", 1, { spell: Boolean(result.magic || result.fusion || result.last) });
    }
    active = null;
    stage.paint(result.final, result.finalDamage ?? result.waves.at(-1)?.damage ?? result.initialDamage);
    onBeat?.(result.hudFinal, "final");
  }

  function stop() {
    finishTurn(false);
    stage.clear();
    effects.stop();
    for (const tile of view.tiles) {
      for (const animation of tile.getAnimations({ subtree: true })) animation.cancel();
    }
  }

  function play(result, a, b, onBeat) {
    finishTurn();
    if (!motion()) {
      stage.paint(result.final, result.finalDamage ?? result.waves.at(-1)?.damage ?? result.initialDamage);
      if (result.portal) cue(settings, "portal");
      else if (result.waves.length) cue(settings, "match", 1);
      onBeat?.(result.hudFinal, "final");
      return 0;
    }
    active = { result, onBeat, impacts: 0 };
    const timeline = turnTimeline(result, speed());
    const dispatch = ({ phase, duration, wave }, late) => {
      if (phase === "swap") {
        stage.swap(result, a, b, duration, late);
        onBeat?.(result.hudBefore, "start");
        if (result.portal) {
          cue(settings, "portal");
          effects.portal(result.before, duration * 2);
        }
      } else if (phase === "portalArrive") stage.swap(result, a, b, duration, late, true);
      else if (phase === "prepare") {
        stage.prepare(wave, duration, late);
        onBeat?.(wave.hudBefore ?? result.hudSwapped, "anticipation", wave);
      } else if (phase === "impact") {
        stage.impact(wave, duration, late);
        effects.impact(wave);
        const spell = wave.depth === 1 && Boolean(result.magic || result.fusion || result.last);
        cue(settings, "match", wave.depth, { spell });
        active.impacts++;
        onBeat?.(wave.hudAfter, "impact", wave);
      } else if (phase === "fall") stage.fall(wave, duration, late);
      else if (phase === "land") stage.land(wave, duration, late);
      else finishTurn();
    };
    clock = turnClock(timeline.beats, dispatch);
    return timeline.total;
  }

  function rejected(a, b) {
    finishTurn();
    if (motion()) stage.reject(a, b, 170 * speed());
  }

  function victory(board) {
    finishTurn();
    if (!motion()) return 0;
    return effects.victory(board);
  }
  return { play, rejected, finishTurn, stop, victory };
}
