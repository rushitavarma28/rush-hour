import { ensureRecipeUnlocks, resetDaily } from './SaveManager.js';
import { DESSERTS, DESSERT_ORDER } from '../data/recipes.js';

// Which pastries join the case when the calendar turns to `day`?
export function dessertsForDay(day) {
  return DESSERT_ORDER.filter((id) => DESSERTS[id]?.unlockDay === day);
}

export const OPEN_TIME = 7 * 60;
export const CLOSE_TIME = 22 * 60;
const MINUTES_PER_SECOND = 2.25;

export function formatClock(minutes) {
  const total = Math.floor(minutes);
  let h = Math.floor(total / 60) % 24;
  const m = total % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function phaseFor(minutes) {
  if (minutes < 11 * 60) return 'morning';
  if (minutes < 17 * 60) return 'afternoon';
  return 'evening';
}

export function phaseLabel(minutes) {
  const p = phaseFor(minutes);
  return p === 'morning' ? 'Morning' : p === 'afternoon' ? 'Afternoon' : 'Evening';
}

export class DayCycle {
  constructor(scene) {
    this.scene = scene;
    this.app = scene.app;
    this.ending = false;
    this.warned = new Set();
    this.phase = phaseFor(this.app.state.time);
    this.lastTint = '';
  }

  get time() {
    return this.app.state.time;
  }

  get phaseNow() {
    return phaseFor(this.time);
  }

  update(dtMs) {
    if (this.ending) return;
    const state = this.app.state;
    const wasPhase = this.phase;
    state.time += (dtMs / 1000) * MINUTES_PER_SECOND;
    const phase = phaseFor(state.time);
    if (phase !== wasPhase) {
      this.phase = phase;
      const messages = {
        morning: 'Morning light. The first regulars are on their way.',
        afternoon: 'Afternoon. The café settles into its busiest stretch.',
        evening: 'Evening. The daylight is fading — switch on the café lamps at the counter switch (E) when you are ready.',
      };
      this.app.ui?.toast(messages[phase], 'success');
      this.scene.setLighting?.(phase);
    }

    if (state.time >= 21 * 60 && !this.warned.has('lastHour')) {
      this.warned.add('lastHour');
      this.app.ui?.toast('One hour until closing. Start thinking about last call.', 'warn');
    }
    if (state.time >= 21 * 60 + 45 && !this.warned.has('closing')) {
      this.warned.add('closing');
      this.app.ui?.toast('Fifteen minutes. The kettle is still warm.', 'warn');
    }
    if (state.time >= CLOSE_TIME) {
      state.time = CLOSE_TIME;
      // Closing routine: the lamps stay on until the player switches them off.
      if (this.app.lighting?.isOn) {
        if (!this.warned.has('lightsOff')) {
          this.warned.add('lightsOff');
          this.app.ui?.toast('Closing time. The café lights are still on — switch them off at the counter switch to lock up.', 'warn', 5600);
        }
        return;
      }
      this.scene.endDay(false);
    }
  }

  finish() {
    this.ending = true;
    const state = this.app.state;
    state.time = CLOSE_TIME;
    this.app.ui?.refreshHud();
  }
}

// End-of-day bookkeeping shared by the auto-closer and the "close up" door.
export function finalizeDay(app, early = false) {
  const state = app.state;
  const report = app.economy.settleDay();
  report.early = early;
  report.newRecipes = ensureRecipeUnlocks(state);
  for (const name of report.newRecipes) {
    state.daily.unlocks.push(`Recipe learned: ${name}`);
  }
  // A little preview of what lands in the bakery case tomorrow.
  report.newDesserts = dessertsForDay(state.day + 1).map((id) => DESSERTS[id].name);
  state.stats.daysPlayed += 1;
  app.save();
  return report;
}

export function beginNextDay(app) {
  const state = app.state;
  state.day += 1;
  state.time = OPEN_TIME;
  // A new morning starts with every lamp switched off.
  state.lightsOn = false;
  resetDaily(state);
  const unlocked = ensureRecipeUnlocks(state);
  // New pastries arrive with a small welcome batch so the first guest who
  // asks for one is not met with an empty shelf.
  const newDesserts = dessertsForDay(state.day);
  for (const id of newDesserts) {
    const have = Math.max(0, Math.floor(Number(state.desserts?.[id]) || 0));
    if (state.day > 1 && have < 2) state.desserts[id] = 2;
  }
  const scene = app.game.scene.getScene('Cafe');
  app.save();
  if (scene && scene.scene.isActive()) scene.scene.restart();
  else app.game.scene.start('Cafe');
  if (unlocked.length) {
    setTimeout(() => app.ui.toast(`New recipe${unlocked.length > 1 ? 's' : ''}: ${unlocked.join(', ')}`, 'success', 4200), 900);
  }
  if (newDesserts.length) {
    const names = newDesserts.map((id) => DESSERTS[id].name).join(', ');
    setTimeout(() => app.ui.toast(`New in the pastry case: ${names} — two of each are on the shelf.`, 'success', 4600), unlocked.length ? 2300 : 900);
  }
}
