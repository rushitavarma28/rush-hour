import { Customer } from '../entities/Customer.js';
import { RECIPES, RECIPE_ORDER } from '../data/recipes.js';
import { RECURRING, WALKINS } from '../data/customers.js';
import { BARK_LINES } from '../data/dialogue.js';

const QUEUE_SLOTS = [
  { x: 384, y: 304 },
  { x: 448, y: 336 },
  { x: 320, y: 336 },
];

const PHASES = [
  { id: 'morning', from: 420, to: 660 },
  { id: 'afternoon', from: 660, to: 1020 },
  { id: 'evening', from: 1020, to: 1440 },
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class CustomerManager {
  constructor(scene, { nav, furniture, coffeeMaker, economy, story }) {
    this.scene = scene;
    this.app = scene.app;
    this.nav = nav;
    this.furniture = furniture;
    this.coffeeMaker = coffeeMaker;
    this.economy = economy;
    this.story = story;
    this.customers = [];
    this.seatOwner = new Map();
    this.queueOwner = new Map();
    this.spawnTimer = 7500;
    this.stopped = false;
    this.uidCounter = 0;
    this.customerCountToday = 0;
    this.shiftStart = scene.app.state.time;
    this.lastToastDay = 0;
  }

  get phase() {
    const t = this.app.state.time;
    return PHASES.find((p) => t >= p.from && t < p.to) || PHASES[0];
  }

  update(dtMs) {
    if (this.stopped) return;
    const state = this.app.state;
    for (const c of [...this.customers]) {
      if (!c.scene) continue;
      c.update(dtMs);
      if (c.patienceExpired) this.expire(c);
    }
    if (state.time >= 1290) {
      // last call: no new guests
      if (!this.lastCallShown) {
        this.lastCallShown = true;
        this.app.ui.toast('Last call. The evening crowd is winding down.', 'warn');
      }
      return;
    }
    if (this.customers.length >= 6) return;
    this.spawnTimer -= dtMs;
    if (this.spawnTimer <= 0) {
      const waiters = this.customers.filter((c) => c.state === 'ordering' || c.state === 'entering').length;
      const freeSeats = this.getFreeSeats().length;
      if (waiters >= 3 || freeSeats <= 0) {
        this.spawnTimer = 4000;
        return;
      }
      this.spawnCustomer();
      this.spawnTimer = this.nextSpawnDelay();
    }
  }

  nextSpawnDelay() {
    const state = this.app.state;
    const phase = this.phase.id;
    let base = phase === 'afternoon' ? 23000 : phase === 'morning' ? 28000 : 27000;
    const repFactor = Math.max(0.72, 1 - (state.reputation - 45) * 0.006);
    const sign = state.upgrades.sign ? 0.82 : 1;
    const dayFactor = Math.max(0.8, 1 - (state.day - 1) * 0.015);
    let delay = base * repFactor * sign * dayFactor;
    delay *= 0.85 + Math.random() * 0.32;
    return Math.max(11000, delay);
  }

  eligibleRegulars() {
    const state = this.app.state;
    const phase = this.phase.id;
    const activeIds = new Set(this.customers.map((c) => c.id));
    return Object.values(RECURRING).filter((c) => {
      if (state.day < c.schedule.startDay) return false;
      if ((state.day - c.schedule.startDay) % c.schedule.every !== 0) return false;
      if (c.schedule.phase !== phase) return false;
      if (state.relationships[c.id]?.lastDay === state.day) return false;
      if (activeIds.has(c.id)) return false;
      return true;
    });
  }

  chooseProfile() {
    const eligible = this.eligibleRegulars();
    const activeIds = new Set(this.customers.map((c) => c.id));
    if (eligible.length && Math.random() < 0.88) {
      // favour characters whose next chapter is ready
      const withBeat = eligible.filter((c) => this.story.beatReady(c.id));
      const chosen = withBeat.length ? pick(withBeat) : pick(eligible);
      return { profile: chosen, isRegular: true };
    }
    const pool = WALKINS.filter((w) => !activeIds.has(w.id));
    return { profile: pick(pool.length ? pool : WALKINS), isRegular: false };
  }

  orderedDrinksFor(profile) {
    const state = this.app.state;
    const unlocked = state.unlockedRecipes.filter((id) => RECIPES[id]);
    const pref = Array.isArray(profile.preferred) ? profile.preferred : [profile.preferred];
    const validPref = pref.filter((id) => unlocked.includes(id));
    if (validPref.length && Math.random() < 0.72) return pick(validPref);
    return pick(unlocked.length ? unlocked : ['espresso']);
  }

  spawnCustomer(forcedProfile = null) {
    const state = this.app.state;
    const choice = forcedProfile ? { profile: forcedProfile, isRegular: !!RECURRING[forcedProfile.id] } : this.chooseProfile();
    const profile = choice.profile;
    const uid = `c${++this.uidCounter}_${profile.id}`;
    const customer = new Customer(this.scene, profile, {
      uid, isRegular: choice.isRegular, x: 480, y: 507,
    });
    customer.phase = this.phase.id;
    const orderId = this.orderedDrinksFor(profile);
    customer.setOrder({ drinkId: orderId, taken: false, served: false, orderId: `o${this.uidCounter}` });
    this.customers.push(customer);
    this.customerCountToday++;
    this.app.audio.play('bell', 0.7);

    if (choice.isRegular) {
      const rel = state.relationships[profile.id];
      rel.lastDay = state.day;
      const first = !rel.met;
      if (first) {
        this.scene.time.delayedCall(900, () => {
          this.app.ui.toast(`${profile.name} is here — first visit.`, 'success');
        });
      }
    }

    const slot = this.allocateQueueSlot(customer);
    const target = slot || { x: 384, y: 304 };
    const walk = this.nav.findPath(480, 505, target.x, target.y);
    customer.setPath(walk, () => this.arriveAtQueue(customer), 78);
    if (!walk.length) {
      customer.container.setPosition(target.x, target.y);
      this.arriveAtQueue(customer);
    }
    this.scene.tweens.add({ targets: customer.container, alpha: { from: 0.2, to: 1 }, duration: 350 });
    return customer;
  }

  allocateQueueSlot(customer) {
    for (let i = 0; i < QUEUE_SLOTS.length; i++) {
      if (!this.queueOwner.has(i)) {
        this.queueOwner.set(i, customer.uid);
        customer.queueSlot = i;
        const s = QUEUE_SLOTS[i];
        const near = this.nav.nearestWalkable(s.x, s.y) || s;
        return near;
      }
    }
    return null;
  }

  freeQueueSlot(customer) {
    if (customer.queueSlot != null) {
      this.queueOwner.delete(customer.queueSlot);
      customer.queueSlot = null;
    }
  }

  arriveAtQueue(customer) {
    if (customer.state === 'leaving' || !customer.container) return;
    customer.state = 'ordering';
    customer.dir = 'up';
    customer.playIdle();
    if (!customer.order) return;
    customer.setOrder(customer.order);
    const comfy = this.app.state.upgrades.comfy ? 0.25 : 0;
    const furniturePatience = this.furniture.patienceBonus();
    const patience = (customer.isRegular ? 62 : 52) * (customer.profile.patience ?? 1) * (1 + comfy) * furniturePatience;
    customer.startPatience(patience);
    customer.bubble.setVisible(true);
  }

  getFreeSeats() {
    const seats = this.furniture.getSeats();
    return seats.filter((s) => !this.seatOwner.has(s.key));
  }

  reserveSeat(customer) {
    const seats = this.getFreeSeats();
    if (!seats.length) return null;
    const c = customer.container;
    seats.sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    const seat = seats[0];
    this.seatOwner.set(seat.key, customer.uid);
    return seat;
  }

  releaseSeat(customer) {
    if (customer.seat) {
      this.seatOwner.delete(customer.seat.key);
      customer.seat = null;
    }
  }

  takeOrder(customer) {
    if (!customer.order || customer.order.taken) return false;
    customer.order.taken = true;
    this.freeQueueSlot(customer);
    this.app.audio.play('order', 0.65);
    const seat = this.reserveSeat(customer);
    if (seat) {
      customer.state = 'toSeat';
      customer.showBubble();
      this.app.ui.toast(`Order taken: ${RECIPES[customer.order.drinkId].name} for ${customer.name.split(' ')[0]}.`, 'success');
      const points = this.nav.findPath(customer.x, customer.y, seat.x, seat.y);
      const goSeat = () => {
        if (!customer.container) return;
        if (points.length) {
          // short settle tween from the nearest walkable point onto the chair
          customer.setPath(points, () => {
            customer.sit(seat);
            customer.setHighlight(false);
          }, 82);
        } else {
          customer.sit(seat);
        }
      };
      goSeat();
    } else {
      // stay at the bar; drink can be served here
      customer.state = 'ordering';
      this.app.ui.toast(`Order taken: ${RECIPES[customer.order.drinkId].name} (no free seats).`, 'warn');
    }
    this.scene.refreshOrdersHud?.();
    return true;
  }

  findServingDrink(customer) {
    return this.coffeeMaker.findDrinkFor(customer.order.drinkId);
  }

  serve(customer) {
    if (!customer.order || !customer.order.taken) {
      if (customer.order && !customer.order.taken) {
        return this.takeOrder(customer);
      }
      return false;
    }
    if (customer.order.served) return false;
    const drink = this.findServingDrink(customer);
    if (!drink) {
      const r = RECIPES[customer.order.drinkId];
      this.app.ui.toast(`No ${r.name} on your tray. Make one at the espresso machine.`, 'warn');
      return false;
    }
    this.coffeeMaker.removeDrink(drink.uid);
    customer.order.served = true;
    customer.state = 'served';
    customer.patienceActive = false;
    customer.hideBubble();
    const patience = customer.patienceRatio();
    const payment = this.economy.serveCustomer(customer, drink, patience);
    customer.popEmote(drink.quality >= 80 ? 'fx_heart' : 'fx_sparkle');
    customer.setHighlight(false);

    const rel = this.app.state.relationships[customer.id];
    if (rel) {
      rel.points += 1;
      rel.visits += 1;
      rel.met = true;
      this.app.state.stats.regularsMet = Object.values(this.app.state.relationships).filter((r) => r.met).length;
    }
    this.app.state.stats.customersServed += 1;
    if (drink.quality >= 90) this.app.state.stats.perfectDrinks += 1;

    const reaction = customer.profile.reaction
      ? drink.quality >= 82 ? customer.profile.reaction.great
        : drink.quality >= 58 ? customer.profile.reaction.ok
          : customer.profile.reaction.bad
      : pick(BARK_LINES.thanks);
    this.scene.showCustomerLine(customer, reaction);

    this.app.audio.play('cash', 0.7);
    this.scene.floatMoney(customer.x, customer.y - 56, payment.total, patience > 0.55);

    customer.startLeaveTimer = 6500 + Math.random() * 4000;
    this.scene.refreshOrdersHud?.();
    this.scene.tutorialStep?.('servedOne');
    this.app.save?.();

    // story beat after a short, natural pause
    const scene = this.scene;
    scene.time.delayedCall(650, () => {
      if (!customer.container) return;
      this.story.triggerBeat(customer);
    });
    return true;
  }

  expire(customer) {
    if (customer.state === 'leaving' || customer.state === 'served') return;
    this.app.state.daily.lost += 1;
    this.app.state.reputation = this.economy.adjustReputation(-1.8, 'lost customer');
    this.app.ui.toast(`${customer.name.split(' ')[0]} waited too long and left.`, 'error');
    this.app.audio.play('error', 0.5);
    customer.patienceExpired = false;
    customer.popEmote('fx_sparkle', 0xd97a5f);
    this.leave(customer, true);
    this.app.save?.();
  }

  leave(customer, upset = false) {
    if (customer.state === 'leaving') return;
    customer.state = 'leaving';
    customer.patienceActive = false;
    customer.hideBubble();
    customer.standUp();
    this.releaseSeat(customer);
    this.freeQueueSlot(customer);
    const path = this.nav.findPath(customer.x, customer.y, 480, 508);
    const finish = () => this.remove(customer);
    if (path.length) {
      customer.setPath(path, finish, upset ? 95 : 80);
    } else {
      this.scene.tweens.add({
        targets: customer.container,
        x: 480, y: 508, alpha: 0,
        duration: 900,
        onComplete: finish,
      });
    }
    this.app.audio.play('bell', 0.35);
  }

  remove(customer) {
    const index = this.customers.indexOf(customer);
    if (index >= 0) this.customers.splice(index, 1);
    customer.destroy();
    this.scene.refreshOrdersHud?.();
  }

  updateServed(dt) {
    for (const c of [...this.customers]) {
      if (c.state === 'served' && c.startLeaveTimer != null) {
        c.startLeaveTimer -= dt;
        if (c.startLeaveTimer <= 0) {
          c.startLeaveTimer = null;
          this.leave(c, false);
        }
      }
    }
  }

  getActiveOrders() {
    return this.customers
      .filter((c) => c.order && c.order.taken && !c.order.served)
      .map((c) => ({
        customerId: c.uid,
        customerName: c.name,
        drinkId: c.order.drinkId,
        patience: c.patienceRatio(),
        state: c.state,
        isRegular: c.isRegular,
      }));
  }

  getInteractables() {
    return this.customers
      .filter((c) => c.state !== 'leaving')
      .map((c) => {
        let label = `Talk to ${c.name.split(' ')[0]}`;
        if (c.state === 'ordering' && c.order && !c.order.taken) label = `Take ${c.name.split(' ')[0]}'s order`;
        else if (c.state === 'ordering' && c.order?.taken) {
          const drink = this.findServingDrink(c);
          label = drink ? `Serve ${RECIPES[c.order.drinkId].name}` : `Check on ${c.name.split(' ')[0]}`;
        } else if (c.state === 'seated') {
          const drink = this.findServingDrink(c);
          label = drink ? `Serve ${RECIPES[c.order.drinkId].name}` : `Check on ${c.name.split(' ')[0]}`;
        } else if (c.state === 'served') label = `Chat with ${c.name.split(' ')[0]}`;
        return {
          id: `customer_${c.uid}`,
          kind: 'customer',
          customer: c,
          x: c.x,
          y: c.y - 18,
          range: 62,
          label,
          icon: 'people',
          action: () => {
            if (c.state === 'ordering' && c.order && !c.order.taken) this.takeOrder(c);
            else if (c.state === 'served') this.scene.quickChat(c);
            else if (c.state === 'leaving') return;
            else this.serve(c);
          },
        };
      });
  }

  dismissAll(early = false) {
    this.stopped = true;
    for (const c of [...this.customers]) {
      if (c.state === 'served' || c.state === 'leaving') continue;
      this.releaseSeat(c);
      this.freeQueueSlot(c);
      this.leave(c, early);
    }
  }

  forceSpawnRegular(id) {
    const profile = RECURRING[id];
    if (!profile) return null;
    return this.spawnCustomer(profile);
  }

  handleServedTimers(dt) {
    this.updateServed(dt);
  }
}
