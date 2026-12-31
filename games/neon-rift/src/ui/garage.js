import { GARAGE } from '../garage.js';
import { byId, select, setText } from './dom.js';

// Bike, rider and helmet share one row of pictures; the tabs above it choose which of the three it shows.
export class Garage {
  constructor(save, portraits, changed) {
    this.save = save;
    this.kind = 'bike';
    this.tabs = [...document.querySelectorAll('[data-garage]')];
    for (const tab of this.tabs) {
      tab.onclick = () => {
        this.kind = tab.dataset.garage;
        this.refresh();
      };
    }
    this.rows = Object.fromEntries(Object.entries(GARAGE).map(([kind, items]) => {
      const row = document.createElement('div');
      row.className = 'modes';
      row.append(...items.map(({ name }, index) => {
        const button = document.createElement('button'), picture = new Image();
        button.type = 'button';
        Object.assign(picture, { src: portraits[kind][index], alt: '', draggable: false });
        button.append(picture, name);
        button.onclick = () => {
          save.set({ [kind]: index });
          this.refresh();
          changed();
        };
        return button;
      }));
      return [kind, row];
    }));
    byId('garage').append(...Object.values(this.rows));
  }

  refresh() {
    const { kind, rows, save } = this;
    select(this.tabs, this.tabs.find(tab => tab.dataset.garage === kind));
    for (const [name, row] of Object.entries(rows)) {
      row.hidden = name !== kind;
      select([...row.children], row.children[save.data[name]]);
    }
    setText(byId('garage-note'), GARAGE[kind][save.data[kind]].note);
  }
}
