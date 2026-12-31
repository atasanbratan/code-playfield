import { View } from './view/view.js';
import { CAMERAS } from './view/camera.js';
import { Sound } from './audio/sound.js';
import { Controls } from './ui/controls.js';
import { Menu, showMessage } from './ui/menu.js';
import { byId } from './ui/dom.js';
import { buildSlots } from './ui/slots.js';
import { Settings } from './ui/settings.js';
import { Tilt } from './ui/tilt.js';
import { watchRotation } from './ui/rotate.js';
import { Save } from './save.js';
import { Game } from './game.js';

let view;
try {
  view = new View(byId('viewport'));
} catch (error) {
  console.warn('Neon Rift graphics:', error);
  showMessage({ title: 'GRAPHICS NEEDED', action: 'RELOAD',
    text: 'Turn on browser graphics acceleration and reload.' });
  byId('continue').onclick = () => location.reload();
}
if (view) startApp();

// Reading the storage property itself can throw when a browser blocks site data.
function openStorage() {
  try { return window.localStorage; }
  catch { return null; }
}

function startApp() {
  const sound = new Sound(), save = new Save(openStorage()), tilt = new Tilt();
  const nextCamera = () => {
    const { rig } = view;
    rig.mode = CAMERAS[(CAMERAS.indexOf(rig.mode) + 1) % CAMERAS.length];
    byId('camera').textContent = rig.mode.toUpperCase();
  };
  const pauseRound = () => { if (game.playing) game.pause(); };
  const settings = new Settings({ save, sound, tilt, pause: pauseRound });
  const controls = new Controls({ playing: () => game.playing && !settings.open,
    pause: () => { if (!settings.open) game.pause(); }, camera: nextCamera,
    sound: () => settings.toggleSound(), tilt });
  const game = new Game({ view, sound, save, controls });
  const menu = new Menu(save, view.portraits, { sector: () => game.preview(), look: () => view.dress(save.data) });
  const openMenu = () => {
    menu.refresh();
    game.menu();
  };

  buildSlots(slot => { controls.use = slot; });
  byId('start').onclick = async () => {
    // Sound must begin inside the tap; the iPhone question about movement comes after it.
    void sound.play('menu');
    await settings.steering();
    if (game.phase === 'menu') game.startMatch();
  };
  byId('continue').onclick = () => game.next();
  byId('to-menu').onclick = openMenu;
  byId('pause').onclick = () => game.pause();
  byId('camera').onclick = nextCamera;
  const fullscreen = byId('fullscreen');
  fullscreen.hidden = !document.documentElement.requestFullscreen;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else {
        await document.documentElement.requestFullscreen();
        // Hard tilting must not turn the picture upright.
        await screen.orientation.lock('landscape');
      }
    } catch { /* Some mobile browsers do not allow fullscreen or locking. */ }
  };
  watchRotation(pauseRound);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (game.playing) game.pause();
    else sound.stop();
  });
  // The first tap or key press is what lets the menu music begin.
  for (const type of ['pointerdown', 'keydown']) {
    window.addEventListener(type, () => {
      if (game.phase === 'menu' && !sound.context) void sound.play('menu');
    });
  }

  openMenu();
  let last = performance.now();
  requestAnimationFrame(function frame(now) {
    const seconds = (now - last) / 1000;
    last = now;
    view.quality.measure(seconds);
    game.frame(Math.min(.1, Math.max(0, seconds)));
    requestAnimationFrame(frame);
  });
}
