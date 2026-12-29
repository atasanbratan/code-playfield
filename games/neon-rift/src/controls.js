export const byId = id => document.getElementById(id);
export function bindControls({ view, sound, pause, begin, choose, turn, hidden }) {
  byId('start').onclick = begin;
  const modes = [...document.querySelectorAll('[data-mode]')];
  for (const button of modes) {
    button.onclick = () => {
      choose(button.dataset.mode);
      for (const mode of modes) {
        const selected = mode === button;
        mode.classList.toggle('selected', selected);
        mode.setAttribute('aria-pressed', String(selected));
      }
    };
  }
  byId('pause').onclick = pause;
  byId('camera').onclick = () => {
    view.mode = view.mode === 'tactical' ? 'chase' : 'tactical';
    byId('camera').textContent = view.mode.toUpperCase();
  };
  const updateSound = enabled => {
    byId('sound').textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
    byId('sound').setAttribute('aria-pressed', String(enabled));
  };
  updateSound(sound.enabled);
  byId('sound').onclick = () => updateSound(sound.toggle());
  const fullscreen = byId('fullscreen');
  fullscreen.hidden = !document.documentElement.requestFullscreen;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch { /* Some mobile browsers do not allow fullscreen. */ }
  };
  byId('left').onpointerdown = event => {
    event.preventDefault();
    turn(-1);
  };
  byId('right').onpointerdown = event => {
    event.preventDefault();
    turn(1);
  };
  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (!['arrowleft', 'arrowright', 'escape', 'a', 'd', 'p'].includes(key)) return;
    event.preventDefault();
    if (event.repeat) return;
    if (key === 'arrowleft' || key === 'a') turn(-1);
    if (key === 'arrowright' || key === 'd') turn(1);
    if (key === 'escape' || key === 'p') pause();
  });
  document.addEventListener('visibilitychange', hidden);
}
