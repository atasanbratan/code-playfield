import { Arena } from './simulation.js';
import { View } from './renderer.js';
import { Sound } from './audio.js';
import { updateHud, showDialog, countdown, hideDialog, showResult } from './hud.js';
import { bindControls, byId } from './controls.js';
import { recordRecent } from '../../../pwa/recent-history.js';

let difficulty = 'pro';
let arena = new Arena(difficulty);
let view;
try {
  view = new View(byId('viewport'));
} catch {
  showDialog('WEBGL REQUIRED', 'Enable browser graphics acceleration and reload.', 'RELOAD');
  byId('start').onclick = () => location.reload();
}

if (view) startApp();

function startApp() {
  const sound = new Sound();
  let phase = 'menu';
  let accum = 0, last = performance.now(), beat = 0, finishDelay = 0;

  function begin(resetMatch) {
    if (resetMatch) arena = new Arena(difficulty);
    else arena.reset();
    view.reset();
    accum = 0;
    beat = 3;
    phase = 'countdown';
    hideDialog();
    countdown('3');
    updateHud(arena);
    recordRecent('neon-rift');
    void sound.start();
  }

  function pause() {
    if (phase === 'run' || phase === 'countdown') {
      phase = 'paused';
      countdown(null);
      sound.stop();
      showDialog('PAUSED', 'Your arena is standing by.', 'RESUME');
    } else if (phase === 'paused') {
      phase = beat > 0 ? 'countdown' : 'run';
      hideDialog();
      if (beat > 0) countdown(String(Math.ceil(beat)));
      void sound.start();
    }
  }

  bindControls({
    view, sound, pause,
    begin: () => phase === 'paused' ? pause() : begin(phase === 'menu' || arena.result?.match),
    choose: mode => { difficulty = mode; },
    turn: delta => {
      if (phase === 'run' || phase === 'countdown') arena.input(delta);
    },
    hidden: () => {
      if (document.hidden && (phase === 'run' || phase === 'countdown')) pause();
    }
  });

  function frame(now) {
    const dt = Math.min(.25, (now - last) / 1000);
    last = now;
    if (phase === 'countdown') {
      const old = Math.ceil(beat);
      beat -= dt;
      if (beat <= 0) {
        beat = 0;
        phase = 'run';
        countdown(null);
      } else if (Math.ceil(beat) !== old) {
        countdown(String(Math.ceil(beat)));
        sound.cue('tick');
      }
    }
    if (phase === 'run') {
      accum += dt;
      while (accum >= arena.interval && phase === 'run') {
        accum -= arena.interval;
        for (const event of arena.step()) {
          if (event.type === 'crash') {
            view.effects.burst(event);
            sound.cue('crash');
          }
          if (event.type === 'turn' && event.rider === 0) sound.cue('turn');
          if (event.type === 'finish') {
            phase = 'finish';
            finishDelay = 1.25;
            if (event.winner === 0) sound.cue('win');
          }
        }
        updateHud(arena);
      }
    }
    if (phase === 'finish' && (finishDelay -= dt) <= 0) {
      phase = 'result';
      showResult(arena);
    }
    sound.drive(1 / arena.interval, phase === 'run' && arena.riders[0].alive);
    const alpha = phase === 'run' || phase === 'paused' ? Math.min(1, accum / arena.interval) : 1;
    view.draw(arena, alpha, dt, phase === 'menu');
    requestAnimationFrame(frame);
  }
  updateHud(arena);
  requestAnimationFrame(frame);
}
