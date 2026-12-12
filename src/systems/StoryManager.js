import { STORY_BEATS, beatsFor } from '../data/dialogue.js';
import { RECURRING, getCustomerProfile } from '../data/customers.js';
import { FURNITURE } from '../data/furniture.js';

export class StoryManager {
  constructor(app) {
    this.app = app;
  }

  get state() {
    return this.app.state;
  }

  relationship(id) {
    return this.state.relationships[id];
  }

  beatReady(customerId) {
    if (!RECURRING[customerId]) return null;
    const rel = this.state.relationships[customerId];
    if (!rel) return null;
    const beats = beatsFor(customerId);
    const beat = beats[rel.stage];
    if (!beat) return null;
    if (this.state.day < (beat.minDay || 1)) return null;
    return beat;
  }

  triggerBeat(customer) {
    if (!RECURRING[customer.id]) return false;
    if (customer.state !== 'served' && customer.state !== 'seated') return false;
    const beat = this.beatReady(customer.id);
    if (!beat) return false;
    const profile = getCustomerProfile(customer.id);
    const relationship = this.state.relationships[customer.id];
    const isFirst = !relationship.met;
    this.app.ui.openDialogue({
      portraitId: customer.id,
      name: profile.name,
      role: profile.role,
      subtitle: `Chapter ${relationship.stage + 1} · ${beat.title}`,
      lines: beat.lines,
      choices: beat.choices,
      onComplete: (choice) => {
        const result = this.completeBeat(customer.id, beat, choice);
        return result;
      },
    });
    if (isFirst) {
      relationship.met = true;
    }
    return true;
  }

  completeBeat(customerId, beat, choice = null) {
    const rel = this.state.relationships[customerId];
    if (!rel) return null;
    rel.stage += 1;
    rel.met = true;
    rel.points += choice?.rel ?? 1;
    if (choice?.flag) this.state.storyFlags[choice.flag] = true;

    const rewards = [];
    const reward = beat.reward || {};
    if (choice?.rel) rewards.push(`+${choice.rel} familiarity`);
    if (reward.money) {
      if (reward.money > 0) {
        this.app.economy.addMoney(reward.money, { revenue: true });
        rewards.push(`+$${reward.money.toFixed(2).replace(/\.00$/, '')}`);
      } else {
        const amount = Math.abs(reward.money);
        this.state.money = Math.round((this.state.money - amount) * 100) / 100;
        this.state.daily.expenses = Math.round((this.state.daily.expenses + amount) * 100) / 100;
        rewards.push(`-$${amount.toFixed(2).replace(/\.00$/, '')} (on the house)`);
      }
    }
    if (reward.rep) {
      this.app.economy.adjustReputation(reward.rep, 'story');
      rewards.push(`+${reward.rep} reputation`);
    }
    if (reward.furniture && FURNITURE[reward.furniture]) {
      this.state.storage[reward.furniture] = (this.state.storage[reward.furniture] || 0) + 1;
      rewards.push(`New décor: ${FURNITURE[reward.furniture].name}`);
      this.state.daily.unlocks.push(`${FURNITURE[reward.furniture].name} added to storage`);
    }
    if (reward.recipe) {
      // reserved for future story-triggered recipes
    }
    const profile = getCustomerProfile(customerId);
    this.state.daily.storyBeats.push({
      customer: profile?.name || customerId,
      title: `Chapter ${rel.stage}: ${beat.title}`,
    });
    this.state.storyFlags[`beat_${beat.id}`] = true;
    this.app.save?.();
    this.app.ui.refreshHud?.();
    this.app.audio.play('success', 0.6);
    return {
      title: beat.title,
      lines: reward.lines || [],
      rewards,
      customerName: profile?.name || '',
      chapter: rel.stage,
    };
  }

  // Used by the regulars book in the pause menu.
  getRoster() {
    return Object.values(RECURRING).map((c) => {
      const rel = this.state.relationships[c.id];
      const beats = beatsFor(c.id);
      const next = beats[rel.stage];
      return {
        id: c.id,
        name: c.name,
        role: c.role,
        accent: c.accent,
        met: rel.met,
        points: rel.points,
        stage: rel.stage,
        chapters: beats.length,
        nextTitle: next ? next.title : null,
        nextDay: next ? next.minDay : null,
        hint: !rel.met
          ? (this.state.day >= c.schedule.startDay ? `Usually visits in the ${c.schedule.phase}.` : 'Not in town yet.')
          : next
            ? (this.state.day >= next.minDay ? 'Ready to talk when you next meet.' : `Comes by on day ${next.minDay} and after.`)
            : 'Their story feels complete. For now.',
      };
    });
  }
}
