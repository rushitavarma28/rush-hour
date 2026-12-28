import {
  makeDefaultState, loadSave, hasSave, writeSave, ensureRecipeUnlocks,
  resetDaily, saveSettings, readSettings, clearSave,
} from './systems/SaveManager.js';
import { AudioManager } from './systems/AudioManager.js';
import { EconomyManager } from './systems/EconomyManager.js';
import { DessertManager } from './systems/DessertManager.js';
import { CoffeeMaker } from './systems/CoffeeMaker.js';
import { LightingManager } from './systems/LightingManager.js';
import { StoryManager } from './systems/StoryManager.js';
import { beginNextDay, OPEN_TIME } from './systems/DayCycle.js';
import { UI } from './ui/UI.js';

export const app = {
  game: null,
  scene: null,
  state: null,
  audio: null,
  ui: null,
  icons: null,
  economy: null,
  desserts: null,
  coffee: null,
  lighting: null,
  story: null,
  furnitureManager: null,
  runStarted: false,

  boot() {
    const saved = loadSave();
    this.state = saved || makeDefaultState();
    this.state.settings = readSettings();
    this.audio = new AudioManager(this.state.settings);
    const root = document.getElementById('ui-root');
    this.ui = new UI(this, root);
    this.economy = new EconomyManager(this);
    this.desserts = new DessertManager(this);
    this.coffee = new CoffeeMaker(this);
    this.lighting = new LightingManager(this);
    this.story = new StoryManager(this);
    this.runStarted = false;
    return this;
  },

  save() {
    if (!this.runStarted || !this.state) return false;
    return writeSave(this.state);
  },

  persistSettings() {
    if (!this.state) return;
    saveSettings(this.state.settings);
    if (this.runStarted) this.save();
  },

  saveSettings() {
    this.persistSettings();
  },

  newGame() {
    const settings = readSettings();
    this.state = makeDefaultState();
    this.state.settings = settings;
    this.runStarted = true;
    this.furnitureManager = null;
    this.save();
    this.ui.closeModals();
    this.ui.hideMenu();
    this.game.scene.stop('Menu');
    this.game.scene.start('Cafe');
    this.audio.unlock();
    this.audio.applySettings(this.state.settings);
  },

  continueGame() {
    const saved = loadSave();
    if (!saved) {
      this.ui.toast('No saved café yet. Start a new game first.', 'warn');
      return;
    }
    this.state = saved;
    this.state.settings = readSettings();
    this.runStarted = true;
    this.save();
    this.ui.closeModals();
    this.ui.hideMenu();
    this.game.scene.stop('Menu');
    this.game.scene.start('Cafe');
    this.audio.unlock();
    this.audio.applySettings(this.state.settings);
  },

  nextDay() {
    beginNextDay(this);
  },

  endDayEarly() {
    this.scene?.endDay?.(true);
  },

  toMenu() {
    this.save();
    this.ui.clearScene();
    this.ui.hideHud();
    this.game.scene.stop('Cafe');
    this.game.scene.start('Menu');
  },

  hasSave,
  clearSave,
  loadSave,
};

if (typeof window !== 'undefined') window.__rushHour = app;
