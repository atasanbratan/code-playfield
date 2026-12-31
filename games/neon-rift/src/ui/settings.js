import { byId, select, setText } from './dom.js';

const NOTES = {
  tilt: 'Turn the phone like a steering wheel.',
  slide: 'Slide your left thumb to steer.',
  blocked: 'Movement is off on this phone, so you steer with your left thumb.'
};

// The settings window: sound for everyone, steering for phones. Every change is saved at once.
export class Settings {
  constructor({ save, sound, tilt, pause }) {
    Object.assign(this, { save, sound, tilt });
    this.dialog = byId('settings');
    this.phone = matchMedia('(pointer: coarse)');
    this.steers = [...document.querySelectorAll('[data-steer-by]')];
    byId('settings-open').onclick = () => {
      pause();
      this.dialog.showModal();
    };
    byId('settings-done').onclick = () => this.dialog.close();
    for (const id of ['sound', 'sound-switch']) byId(id).onclick = () => this.toggleSound();
    for (const button of this.steers) {
      button.onclick = () => {
        save.set({ steer: button.dataset.steerBy });
        void this.steering();
      };
    }
    this.bindSlider('volume', value => sound.setVolume(value));
    this.bindSlider('strength', value => { tilt.strength = value; });
    byId('volume').addEventListener('change', () => sound.sample());
    this.showSound();
    this.showSteering(save.data.steer);
  }

  get open() {
    return this.dialog.open;
  }

  bindSlider(name, apply) {
    const slider = byId(name), show = () => {
      setText(byId(name + '-value'), slider.value + '%');
      apply(Number(slider.value));
    };
    slider.value = this.save.data[name];
    slider.oninput = () => {
      this.save.set({ [name]: Number(slider.value) });
      show();
    };
    show();
  }

  toggleSound() {
    this.sound.toggle();
    this.showSound();
  }

  showSound() {
    const { enabled } = this.sound;
    byId('sound').setAttribute('aria-pressed', String(enabled));
    byId('sound-switch').setAttribute('aria-checked', String(enabled));
    setText(byId('sound-switch'), enabled ? 'ON' : 'OFF');
    byId('volume').disabled = !enabled;
  }

  // Must be called from a tap, because iPhones ask for permission here. Without a sensor the thumb steers.
  async steering() {
    const wanted = this.save.data.steer;
    this.showSteering(wanted);
    if (!this.phone.matches || wanted !== 'tilt') return this.tilt.stop();
    const works = await this.tilt.start();
    const changed = this.save.data.steer !== 'tilt';
    if (!works || changed) this.tilt.stop();
    if (!works && !changed) this.showSteering('slide', 'blocked');
    return undefined;
  }

  showSteering(steer, note = steer) {
    document.body.dataset.steer = this.phone.matches ? steer : 'slide';
    select(this.steers, this.steers.find(button => button.dataset.steerBy === steer));
    byId('strength').disabled = steer !== 'tilt';
    setText(byId('steer-note'), NOTES[note]);
  }
}
