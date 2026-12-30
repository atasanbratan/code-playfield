import { BIKES } from '../garage.js';
import { SECTORS } from '../sim/sectors.js';
import { byId, setText } from './dom.js';
import { css as hex } from './icons.js';

export function paintSector(sector) {
  const { style } = document.documentElement;
  style.setProperty('--you', hex(sector.you));
  style.setProperty('--enemy', hex(sector.enemy));
  style.setProperty('--accent', hex(sector.accent));
}

function select(buttons, chosen) {
  for (const button of buttons) button.setAttribute('aria-pressed', String(button === chosen));
}

// Sector, difficulty and bike pickers. Locked sectors stay visible so the goal is clear.
export class Menu {
  constructor(save, portraits, changed) {
    this.save = save;
    this.sectors = SECTORS.map((sector, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.style.setProperty('--tint', hex(sector.accent));
      button.append(...['b', 'span', 'i'].map(tag => document.createElement(tag)));
      button.children[0].textContent = index + 1;
      button.children[1].textContent = sector.name;
      button.onclick = () => {
        save.set({ sector: index });
        this.refresh();
        changed.sector();
      };
      return button;
    });
    byId('sectors').append(...this.sectors);
    this.modes = [...document.querySelectorAll('[data-mode]')];
    for (const button of this.modes) {
      button.onclick = () => {
        save.set({ mode: button.dataset.mode });
        this.refresh();
      };
    }
    this.bikes = BIKES.map(({ name }, bike) => {
      const button = document.createElement('button'), picture = new Image();
      button.type = 'button';
      Object.assign(picture, { src: portraits[bike], alt: '', draggable: false });
      button.append(picture, name);
      button.onclick = () => {
        save.set({ bike });
        this.refresh();
        changed.bike();
      };
      return button;
    });
    byId('bikes').append(...this.bikes);
    this.refresh();
  }

  refresh() {
    const { sector, mode, bike, unlocked } = this.save.data;
    this.sectors.forEach((button, index) => {
      const medal = this.save.medal(index), locked = index > unlocked;
      button.disabled = locked;
      button.lastChild.textContent = locked ? 'LOCKED' : medal;
      button.setAttribute('aria-label', SECTORS[index].name
        + (locked ? ', locked' : medal ? ', best rank ' + medal : ''));
    });
    select(this.sectors, this.sectors[sector]);
    select(this.modes, this.modes.find(button => button.dataset.mode === mode));
    select(this.bikes, this.bikes[bike]);
    setText(byId('bike-note'), BIKES[bike].note);
    setText(byId('sector-note'), SECTORS[sector].note);
    paintSector(SECTORS[sector]);
  }
}

export function showMenu() {
  byId('overlay').hidden = false;
  byId('menu').hidden = false;
  byId('message').hidden = true;
  byId('start').focus({ preventScroll: true });
}

export function showMessage({ title, text, action, rank = '', tone = '', stats = [] }) {
  byId('overlay').hidden = false;
  byId('menu').hidden = true;
  byId('message').hidden = false;
  byId('message').className = 'panel ' + tone;
  setText(byId('message-title'), title);
  setText(byId('message-text'), text);
  setText(byId('rank'), rank);
  byId('stats').replaceChildren(...stats.flatMap(([name, value]) => [
    Object.assign(document.createElement('dt'), { textContent: name }),
    Object.assign(document.createElement('dd'), { textContent: value })
  ]));
  setText(byId('continue'), action);
  byId('continue').focus({ preventScroll: true });
}

export const hideOverlay = () => { byId('overlay').hidden = true; };
