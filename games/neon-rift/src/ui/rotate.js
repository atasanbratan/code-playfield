import { byId } from './dom.js';

// Phones play sideways. rotate.css shows the turn screen; here a running round is paused behind it.
export function watchRotation(pause) {
  const upright = matchMedia('(pointer: coarse) and (orientation: portrait)');
  upright.addEventListener('change', () => { if (upright.matches) pause(); });

  // Android can turn the picture itself, even with auto-rotate off. iPhones do not allow it.
  const page = document.documentElement, button = byId('turn');
  button.hidden = !page.requestFullscreen || !screen.orientation?.lock;
  button.onclick = async () => {
    try {
      if (!document.fullscreenElement) await page.requestFullscreen();
      await screen.orientation.lock('landscape');
    } catch {
      button.hidden = true;
    }
  };
}
