import { ENERGY, LEAP, TARGET_WINS } from '../sim/rules.js';
import { byId, setText } from './dom.js';
import { updateSlots } from './slots.js';

const pad = n => String(n).padStart(2, '0');

export function updateHud(arena) {
  const [player, ...rivals] = arena.riders, seconds = Math.floor(arena.elapsed);
  setText(byId('time'), pad(Math.floor(seconds / 60)) + ':' + pad(seconds % 60));
  setText(byId('round'), 'ROUND ' + arena.round);
  setText(byId('alive'), rivals.filter(rider => rider.alive).length + ' / ' + rivals.length);
  setText(byId('speed'), String(Math.round(player.alive && arena.elapsed ? player.speed * 7.5 : 0)));
  const energy = byId('energy');
  energy.style.setProperty('--level', (player.energy / ENERGY.max).toFixed(3));
  energy.classList.toggle('low', player.energy < LEAP.cost);
  energy.classList.toggle('charging', player.grind > .3);
  updateSlots(player);
  byId('leap').classList.toggle('empty', player.energy < LEAP.cost);
  for (const [index, id] of ['wins', 'losses'].entries()) {
    [...byId(id).children].forEach((pip, i) => pip.classList.toggle('on', i < arena.scores[index]));
    byId(id).setAttribute('aria-label', arena.scores[index] + ' of ' + TARGET_WINS + ' rounds');
  }
}

let quiet;

// Replaying the animation needs a fresh element, so the message is swapped rather than edited.
export function announce(text, detail = '', tone = '', seconds = 1.6) {
  const call = document.createElement('div');
  call.className = 'call ' + tone;
  call.append(Object.assign(document.createElement('b'), { textContent: text }),
    Object.assign(document.createElement('span'), { textContent: detail }));
  byId('calls').replaceChildren(call);
  clearTimeout(quiet);
  quiet = setTimeout(() => call.remove(), seconds * 1000);
}

export function clearCalls() {
  clearTimeout(quiet);
  byId('calls').replaceChildren();
}
