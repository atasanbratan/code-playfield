import { byId } from './dom.js';
import { POWER_STYLE, css } from './icons.js';

let shown = '';

// Buttons work by tap on phones; the number shows the matching key.
export function buildSlots(use) {
  [...byId('slots').children].forEach((button, slot) => {
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      use(slot);
    });
  });
}

export function updateSlots(player) {
  byId('slots').classList.toggle('shielded', player.shield > 0);
  if (shown === player.powers.join()) return;
  shown = player.powers.join();
  [...byId('slots').children].forEach((button, slot) => {
    const style = POWER_STYLE[player.powers[slot]];
    button.querySelector('path').setAttribute('d', style?.icon || '');
    button.style.setProperty('--power', style ? css(style.color) : '');
    button.classList.toggle('full', Boolean(style));
    button.setAttribute('aria-label', style ? 'Use ' + style.name : 'Empty power slot');
  });
}
