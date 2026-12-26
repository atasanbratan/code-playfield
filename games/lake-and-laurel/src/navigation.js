import { nextLevel, openRound } from "./model/progress.js";
import { openDaily } from "./model/daily.js";
import { complete } from "./model/round.js";
import { homeView, gardenView } from "./ui/home.js";
import { decorateView } from "./ui/decorate.js";
import { settingsView, applySettings } from "./ui/settings.js";
import { levelsView } from "./ui/levels.js";
import { albumView } from "./ui/album.js";
import { dailyView } from "./ui/daily-view.js";

// Buttons pass their click event, so arguments are only used when they have the right type.
const pageOf = value => typeof value === "number" ? value : 0;

export function createActions({ state, show, playRound, save, audio, scene }) {
  const actions = {
    home: () => show(homeView(state, actions), true, false),
    garden(planted) {
      show(gardenView(state, actions), true);
      if (Array.isArray(planted)) planted.forEach((id, i) => scene.reveal(id, 400 + i * 1000));
    },
    decorate: id => show(decorateView(state, actions, id), true),
    decorated(id) {
      save();
      scene.refresh(true);
      if (id === "tune") audio.sync();
      else if (id) scene.celebrate(id);
    },
    album: page => show(albumView(state, actions, pageOf(page))),
    settings: page => show(settingsView(state, actions, pageOf(page))),
    levels: (mode, page) => show(levelsView(state, actions, typeof mode === "string" ? mode : "classic", page)),
    daily: page => show(dailyView(state, actions, pageOf(page))),
    settingsChanged() {
      applySettings(state.settings);
      audio.sync();
      save();
    },
    play(mode, level, replay = false) {
      const current = state[mode].active;
      const target = level ?? (current && !complete(current) ? current.level : nextLevel(state, mode));
      playRound(openRound(state, mode, target, replay));
    },
    playDaily: (date, replay = false) => playRound(openDaily(state, date, replay), date),
  };
  return actions;
}
