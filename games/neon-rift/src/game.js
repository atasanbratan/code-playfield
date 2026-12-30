import { Arena } from './sim/arena.js';
import { NAMES, STEP } from './sim/rules.js';
import { SECTORS } from './sim/sectors.js';
import { announce, clearCalls, updateHud } from './ui/hud.js';
import { drawRadar } from './ui/radar.js';
import { hideOverlay, paintSector, showMenu, showMessage } from './ui/menu.js';
import { POWER_STYLE } from './ui/icons.js';
import { recordRecent } from '../../../pwa/recent-history.js';

const COUNT = 3;
const SHOTS = { menu: 'attract', finish: 'finale', result: 'result' };
const HINTS = ['Floor cells give you powers. Use them!',
  'Ride close to light walls to charge', 'Leap over a wall when you are trapped',
  'Brake to turn tighter', 'Boost, then cut across their path'];

// Owns the match flow: menu, countdown, run, finish, result and paused.
export class Game {
  constructor({ view, sound, save, controls }) {
    Object.assign(this, { view, sound, save, controls });
    this.accumulator = 0;
    this.tempo = 1;
    this.count = 0;
    this.wait = 0;
    this.radarWait = 0;
  }

  get playing() {
    return ['countdown', 'run', 'finish'].includes(this.phase);
  }

  setPhase(phase) {
    this.phase = phase;
    document.body.dataset.phase = phase;
  }

  menu() {
    this.setPhase('menu');
    this.preview();
    clearCalls();
    showMenu();
    if (this.sound.context) void this.sound.play('menu');
  }

  // Behind the menu two crews of rivals ride the chosen sector.
  preview() {
    const { sector } = this.save.data;
    this.arena = new Arena({ sector, mode: 'elite', demo: true });
    this.view.setSector(sector);
    this.view.dress(this.save.data.bike);
  }

  startMatch(sector = this.save.data.sector) {
    this.save.set({ sector });
    paintSector(SECTORS[sector]);
    this.arena = new Arena({ sector, mode: this.save.data.mode });
    this.view.setSector(sector);
    recordRecent('neon-rift');
    this.startRound();
  }

  startRound() {
    this.view.reset();
    this.view.rig.heading = 0;
    this.accumulator = 0;
    this.tempo = 1;
    this.count = COUNT;
    this.controls.release();
    this.setPhase('countdown');
    hideOverlay();
    announce(String(COUNT), HINTS[(this.arena.round - 1) % HINTS.length], 'count', 1.1);
    updateHud(this.arena);
    drawRadar(this.arena);
    void this.sound.play('arena').then(() => this.sound.cue('tick'));
  }

  next() {
    if (this.phase === 'paused') return this.pause();
    if (this.phase !== 'result') return undefined;
    if (!this.arena.result.match) {
      this.arena.reset();
      return this.startRound();
    }
    const { sectorIndex, result } = this.arena;
    return this.startMatch(result.won && SECTORS[sectorIndex + 1] ? sectorIndex + 1 : sectorIndex);
  }

  pause() {
    if (this.phase === 'countdown' || this.phase === 'run') {
      this.setPhase('paused');
      this.controls.release();
      this.sound.stop();
      showMessage({ title: 'PAUSED', text: 'The arena is waiting.', action: 'RESUME' });
    } else if (this.phase === 'paused') {
      this.setPhase(this.count > 0 ? 'countdown' : 'run');
      hideOverlay();
      void this.sound.play('arena');
    }
  }

  frame(dt) {
    const { arena, view } = this;
    if (this.phase === 'countdown') this.countDown(dt);
    this.tempo = Math.min(1, this.tempo + dt * (this.phase === 'finish' ? .25 : 1.1));
    const moving = this.phase !== 'countdown' && this.phase !== 'paused', slow = moving ? dt * this.tempo : 0;
    if (this.phase === 'run' || this.phase === 'menu') this.simulate(slow);
    if (this.phase === 'finish' || (this.phase === 'menu' && arena.result)) this.settle(dt);
    const player = arena.riders[0], running = this.phase === 'run';
    if (this.phase !== 'menu' && this.phase !== 'result') {
      updateHud(arena);
      if ((this.radarWait -= dt) < 0) {
        this.radarWait = .05;
        drawRadar(arena);
      }
    }
    this.sound.follow(player, running && player.alive, this.intensity());
    const shot = SHOTS[this.phase] || 'ride';
    const alpha = arena.result ? 1 : this.accumulator / STEP;
    const effects = this.phase === 'countdown' ? dt : slow;
    view.draw(this.arena, this.arena === arena ? alpha : 0, effects, shot, this.count > 0 ? this.count : null);
  }

  intensity() {
    const { arena } = this, player = arena.riders[0];
    if (this.phase !== 'run') return .3;
    const left = arena.riders.filter(rider => rider.alive).length;
    return Math.min(1, .45 + (player.boosting ? .2 : 0) + player.grind * .2 + (left === 2 ? .2 : 0)
      + (arena.collapsing ? .4 : 0));
  }

  countDown(dt) {
    const before = Math.ceil(this.count);
    this.count = Math.max(0, this.count - dt);
    const now = Math.ceil(this.count);
    if (now === before) return;
    if (now) announce(String(now), HINTS[(this.arena.round - 1) % HINTS.length], 'count', 1.1);
    else {
      this.setPhase('run');
      announce('GO', '', 'count', .7);
    }
    this.sound.cue(now ? 'tick' : 'go');
  }

  simulate(dt) {
    this.accumulator += dt;
    while (this.accumulator >= STEP && !this.arena.result) {
      this.accumulator -= STEP;
      const boosting = this.arena.riders[0].boosting;
      for (const event of this.arena.step(this.controls.read())) this.react(event);
      if (!boosting && this.arena.riders[0].boosting && this.phase === 'run') this.sound.cue('boost');
    }
  }

  react(event) {
    const { arena, view, sound } = this, live = this.phase === 'run' || event.type === 'finish';
    if (event.type === 'crash') view.crash(event, arena.riders[event.rider]);
    if (event.type === 'scrape') view.scrape(event.rider);
    if (['power', 'hit', 'block', 'burn'].includes(event.type)) view.power(event);
    if (!live || this.phase === 'menu') return;
    if (event.type === 'finish') return this.finishRound(event);
    if (event.type === 'crash') {
      sound.cue('crash', event.rider ? .6 : 1);
      if (event.rider && event.by === 0) this.tempo = .4;
      const weapon = event.cause ? POWER_STYLE[event.cause].name.toLowerCase() : 'wall';
      const detail = event.by === 0 ? 'Your ' + weapon + '. Energy +40' : '';
      if (event.rider) announce(NAMES[event.rider] + ' SHATTERED', detail, 'good');
    } else if (event.type === 'collapse') {
      sound.cue('collapse');
      announce('ARENA CLOSING', 'Stay inside the red line', 'bad', 2.4);
    } else if (event.type === 'power') sound.cue(event.kind, event.rider ? .45 : 1);
    else if (event.type !== 'burn' && event.rider === 0) sound.cue(event.type);
    return undefined;
  }

  finishRound({ won }) {
    this.setPhase('finish');
    this.tempo = .22;
    this.wait = 2;
    this.sound.cue(won ? 'win' : 'lose');
    announce(won ? 'ROUND WON' : 'YOU SHATTERED', '', won ? 'good' : 'bad', 2);
  }

  settle(dt) {
    if (this.phase === 'menu') {
      this.wait += dt;
      if (this.wait < 2.5) return;
      this.wait = 0;
      this.arena.reset();
      this.view.reset();
      return;
    }
    if ((this.wait -= dt) > 0) return;
    this.setPhase('result');
    this.wait = 0;
    this.showResult();
  }

  showResult() {
    const { arena, save } = this, { won, match } = arena.result, [wins, losses] = arena.scores;
    const score = wins + ' - ' + losses, tone = won ? 'good' : 'bad';
    if (!match) {
      showMessage({ title: won ? 'ROUND WON' : 'ROUND LOST', text: score + '. First to 3 wins the sector.',
        action: 'NEXT ROUND', tone });
      return;
    }
    const last = arena.sectorIndex === SECTORS.length - 1;
    const rank = won ? save.win(arena.sectorIndex, losses) : '';
    void this.sound.play('menu');
    showMessage({
      title: won ? (last ? 'THE RIFT IS YOURS' : 'SECTOR CLEARED') : 'SECTOR LOST', rank, tone,
      text: won ? (last ? 'All five sectors are open.' : 'Next: ' + SECTORS[arena.sectorIndex + 1].name + '.')
        : 'The hunters hold ' + arena.sector.name + '.',
      action: won && !last ? 'NEXT SECTOR' : 'RIDE AGAIN',
      stats: [['Rounds', score], ['Rivals you stopped', String(arena.kills)]]
    });
  }
}
