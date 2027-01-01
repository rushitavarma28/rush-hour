import { Customer } from '../entities/Customer.js';
import {
  RECIPES, RECIPE_ORDER, DESSERTS, DESSERT_ORDER, ADDONS,
} from '../data/recipes.js';
import { RECURRING, WALKINS } from '../data/customers.js';
import { BARK_LINES } from '../data/dialogue.js';
import { planForDay, rushAt } from '../data/difficulty.js';

const QUEUE_SLOTS = [
  // All waiting spots sit along the customer-facing side of the counter
  // (y=312, in front of the counter base ending at y=290), each opposite a
  // spot the player can reach on the staff side of the counter.
  { x: 488, y: 312 },
  { x: 280, y: 312 },
  { x: 680, y: 312 },
  { x: 360, y: 312 },
  { x: 136, y: 312 },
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
    this.rushLabel = null;
    this.eventIndex = 0;
    this.lastCallShown = false;
  }

  get plan() {
    return planForDay(this.app.state.day);
  }

  get phase() {
    const t = this.app.state.time;
    return PHASES.find((p) => t >= p.from && t < p.to) || PHASES[0];
  }

  update(dtMs) {
    if (this.stopped) return;
    const state = this.app.state;
    const plan = this.plan;

    // Timed day notes, then rush-hour transitions.
    while (this.eventIndex < plan.events.length && state.time >= plan.events[this.eventIndex].at) {
      const ev = plan.events[this.eventIndex++];
      if (ev.text) this.app.ui?.toast(ev.text, 'info', 3800);
    }
    const rush = rushAt(plan, state.time);
    const rushLabel = rush?.label || null;
    if (rushLabel !== this.rushLabel) {
      if (rushLabel) this.app.ui?.toast(`Rush hour: ${rushLabel}! Orders are stacking up.`, 'warn', 3600);
      else if (this.rushLabel) this.app.ui?.toast('The rush eases. Take a breath and tidy the tray.', 'success', 3000);
      this.rushLabel = rushLabel;
    }

    for (const c of [...this.customers]) {
      if (!c.scene) continue;
      c.update(dtMs);
      if (c.patienceExpired) this.expire(c);
    }
    this.resolveBubbles();
    if (state.time >= 1290) {
      // last call: no new guests
      if (!this.lastCallShown) {
        this.lastCallShown = true;
        this.app.ui.toast('Last call. The evening crowd is winding down.', 'warn');
      }
      return;
    }
    const cap = plan.maxCustomers + (rush?.maxBonus || 0);
    if (this.customers.length >= cap) return;
    this.spawnTimer -= dtMs;
    if (this.spawnTimer <= 0) {
      const waiters = this.customers.filter((c) => c.state === 'ordering' || c.state === 'entering' || c.state === 'toSeat').length;
      const freeSeats = this.getFreeSeats().length;
      if (waiters >= plan.maxWaiters || freeSeats <= 0) {
        this.spawnTimer = 3200;
        return;
      }
      this.spawnCustomer();
      this.spawnTimer = this.nextSpawnDelay();
    }
  }

  nextSpawnDelay() {
    const state = this.app.state;
    const plan = this.plan;
    const phase = this.phase.id;
    const base = plan.spawn[phase] ?? plan.spawn.afternoon;
    const repFactor = Math.max(0.68, 1 - (state.reputation - 45) * 0.006);
    const sign = state.upgrades.sign ? 0.82 : 1;
    const dayFactor = Math.max(0.8, 1 - (state.day - 1) * 0.012);
    const rush = rushAt(plan, state.time);
    const rushMul = rush ? rush.spawnMul : 1;
    let delay = base * repFactor * sign * dayFactor * rushMul;
    delay *= 0.86 + Math.random() * 0.3;
    return Math.max(plan.minSpawnDelay ?? 3000, delay);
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
    if (eligible.length && Math.random() < this.plan.regularChance) {
      // favour characters whose next chapter is ready
      const withBeat = eligible.filter((c) => this.story.beatReady(c.id));
      const chosen = withBeat.length && Math.random() < 0.7 ? pick(withBeat) : pick(eligible);
      return { profile: chosen, isRegular: true };
    }
    const day = this.app.state.day;
    const pool = WALKINS.filter((w) => (w.minDay || 1) <= day && !activeIds.has(w.id));
    const fallback = WALKINS.filter((w) => (w.minDay || 1) <= day);
    return { profile: pick(pool.length ? pool : (fallback.length ? fallback : WALKINS)), isRegular: false };
  }

  orderedDrinksFor(profile) {
    const state = this.app.state;
    const unlocked = state.unlockedRecipes.filter((id) => RECIPES[id]);
    const pref = Array.isArray(profile.preferred) ? profile.preferred : [profile.preferred];
    const validPref = pref.filter((id) => unlocked.includes(id));
    const order = this.plan;
    if (validPref.length && Math.random() < 0.72) return pick(validPref);
    // Lean gently toward drinks that have been on the menu a little while.
    const newer = unlocked.filter((id) => RECIPES[id].unlock);
    if (newer.length && Math.random() < Math.min(0.45, 0.18 + (order.day - 2) * 0.06)) return pick(newer);
    return pick(unlocked.length ? unlocked : ['espresso']);
  }

  pickDessert() {
    const day = this.app.state.day;
    const unlocked = DESSERT_ORDER.filter((id) => DESSERTS[id] && DESSERTS[id].unlockDay <= day);
    if (!unlocked.length) return null;
    // Pastries in the case are more likely to be ordered than empty slots.
    const weighted = [];
    for (const id of unlocked) {
      const weight = (this.app.desserts?.stock(id) || 0) > 0 ? 3 : 1;
      for (let i = 0; i < weight; i++) weighted.push(id);
    }
    return pick(weighted);
  }

  pickAddons() {
    const plan = this.plan;
    if (!plan.maxAddons || !plan.addonPool.length) return [];
    if (Math.random() >= plan.addonChance) return [];
    const pool = [...plan.addonPool];
    const out = [];
    const doubleChance = plan.doubleAddonChance ?? 0.26;
    const count = plan.maxAddons >= 2 && Math.random() < doubleChance ? 2 : 1;
    while (out.length < count && pool.length) {
      const idx = Math.floor(Math.random() * pool.length);
      const [id] = pool.splice(idx, 1);
      if (ADDONS[id]) out.push(id);
    }
    return out;
  }

  generateOrder(profile) {
    const state = this.app.state;
    const plan = this.plan;
    const drinkId = this.orderedDrinksFor(profile);
    const addons = this.pickAddons();
    let dessertId = null;
    if (Math.random() < plan.dessertChance) dessertId = this.pickDessert();
    if (addons.length) state.daily.specialsOffered += 1;
    return {
      orderId: `o${this.uidCounter + 1}_${Math.floor(Math.random() * 1000)}`,
      drinkId,
      addons,
      dessertId,
      taken: false,
      drinkServed: false,
      dessertServed: false,
      served: false,
    };
  }

  spawnCustomer(forcedProfile = null) {
    const state = this.app.state;
    if (typeof forcedProfile === 'string') {
      forcedProfile = RECURRING[forcedProfile] || WALKINS.find((w) => w.id === forcedProfile) || null;
    }
    const choice = forcedProfile ? { profile: forcedProfile, isRegular: !!RECURRING[forcedProfile.id] } : this.chooseProfile();
    const profile = choice.profile;
    const uid = `c${++this.uidCounter}_${profile.id}`;
    const customer = new Customer(this.scene, profile, {
      uid, isRegular: choice.isRegular, x: 480, y: 507,
    });
    customer.phase = this.phase.id;
    const order = this.generateOrder(profile);
    customer.setOrder(order);
    this.customers.push(customer);
    if (this.customerCountToday === 0) this.app.ui?.clearDayOneGuide?.(true);
    this.customerCountToday++;
    this.app.audio.play('bell', 0.7);

    if (choice.isRegular) {
      const rel = state.relationships[profile.id];
      if (rel) rel.lastDay = state.day;
      const first = rel && !rel.met;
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

  patienceFor(customer) {
    const state = this.app.state;
    const plan = this.plan;
    const comfy = state.upgrades.comfy ? 0.25 : 0;
    const furniturePatience = this.furniture.patienceBonus();
    const rush = rushAt(plan, state.time);
    const rushFactor = rush ? 0.93 : 1;
    const base = (customer.isRegular ? 62 : 52) * (customer.profile.patience ?? 1);
    const seconds = base * (1 + comfy) * furniturePatience * plan.patienceScale * rushFactor;
    return Math.max(16, seconds);
  }

  arriveAtQueue(customer) {
    if (customer.state === 'leaving' || !customer.container) return;
    customer.state = 'ordering';
    customer.dir = 'up';
    customer.playIdle();
    if (!customer.order) return;
    customer.setOrder(customer.order);
    customer.startPatience(this.patienceFor(customer));
    customer.bubble.setVisible(false).setAlpha(0);
    customer.showBubble();
  }

  pruneSeatOwners(seats = this.furniture.getSeats()) {
    const valid = new Set(seats.map((s) => s.key));
    for (const key of [...this.seatOwner.keys()]) {
      if (!valid.has(key)) this.seatOwner.delete(key);
    }
  }

  getFreeSeats() {
    const seats = this.furniture.getSeats();
    this.pruneSeatOwners(seats);
    return seats.filter((s) => !this.seatOwner.has(s.key));
  }

  occupiedSeatsByTable(seats) {
    const counts = new Map();
    for (const s of seats) {
      if (!this.seatOwner.has(s.key)) continue;
      const tableKey = s.tableKey || s.key;
      counts.set(tableKey, (counts.get(tableKey) || 0) + 1);
    }
    return counts;
  }

  reserveSeat(customer) {
    const allSeats = this.furniture.getSeats();
    this.pruneSeatOwners(allSeats);
    const free = allSeats.filter((s) => !this.seatOwner.has(s.key));
    if (!free.length) return null;
    const c = customer.container;
    const cx = c?.x ?? 480;
    const cy = c?.y ?? 312;
    const occupied = this.occupiedSeatsByTable(allSeats);
    // Seat single guests at empty tables first so the room fills naturally
    // instead of stacking everyone at the nearest table. Only share a table
    // (its second seat) once every available table already has a guest.
    const emptyTableSeats = free.filter((s) => !(occupied.get(s.tableKey || s.key) > 0));
    const pool = emptyTableSeats.length ? emptyTableSeats : free;
    pool.sort((a, b) => {
      const da = Math.hypot(a.x - cx, a.y - cy);
      const db = Math.hypot(b.x - cx, b.y - cy);
      return da - db || String(a.key).localeCompare(String(b.key));
    });
    const seat = pool[0];
    this.seatOwner.set(seat.key, customer.uid);
    // Attach the reservation to the guest immediately: they can expire or be
    // dismissed while still walking from the counter to the chair, and
    // releaseSeat() must still know which seat to free.
    customer.seat = seat;
    return seat;
  }

  releaseSeat(customer) {
    if (customer.seat) {
      if (this.seatOwner.get(customer.seat.key) === customer.uid) {
        this.seatOwner.delete(customer.seat.key);
      }
      customer.seat = null;
    }
  }

  describeOrder(order) {
    const recipe = RECIPES[order.drinkId];
    const bits = [recipe.name];
    if (order.dessertId && DESSERTS[order.dessertId]) bits.push(DESSERTS[order.dessertId].name);
    let extra = '';
    if (order.addons?.length) {
      extra = ` · ${order.addons.map((a) => ADDONS[a]?.label || a).join(', ')}`;
    }
    return `${bits.join(' + ')}${extra}`;
  }

  takeOrder(customer) {
    if (!customer.order || customer.order.taken) return false;
    customer.order.taken = true;
    this.freeQueueSlot(customer);
    this.app.audio.play('order', 0.65);
    const seat = this.reserveSeat(customer);
    const first = customer.name.split(' ')[0];
    if (seat) {
      customer.state = 'toSeat';
      customer.showBubble();
      this.app.ui.toast(`Order taken: ${this.describeOrder(customer.order)} for ${first}.`, 'success', 3600);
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
      this.app.ui.toast(`Order taken: ${this.describeOrder(customer.order)} (no free seats).`, 'warn', 3600);
    }
    this.scene.refreshOrdersHud?.();
    return true;
  }

  findServingDrink(customer) {
    if (!customer.order) return null;
    return this.coffeeMaker.findDrinkFor(customer.order.drinkId, customer.order.addons || []);
  }

  findServingPastry(customer) {
    if (!customer.order?.dessertId) return null;
    return this.coffeeMaker.getTray()
      .find((it) => it.type === 'pastry' && it.dessertId === customer.order.dessertId) || null;
  }

  orderComplete(customer) {
    const o = customer.order;
    return !!o && !!o.drinkServed && (!o.dessertId || !!o.dessertServed);
  }

  // Main interaction with a guest: take the order, or hand over whatever
  // part of it is ready (drink first, then the carried pastry).
  serve(customer) {
    if (!customer.order) return false;
    if (!customer.order.taken) return this.takeOrder(customer);
    if (customer.order.served || customer.state === 'leaving') return false;
    const order = customer.order;
    const first = customer.name.split(' ')[0];

    if (!order.drinkServed) {
      const drink = this.findServingDrink(customer);
      if (drink) return this.serveDrink(customer, drink);
    }

    if (order.dessertId && !order.dessertServed) {
      const pastry = this.findServingPastry(customer);
      if (pastry) return this.servePastry(customer, pastry);
    }

    if (!order.drinkServed) {
      const recipe = RECIPES[order.drinkId];
      const base = this.coffeeMaker.findBaseDrink(order.drinkId);
      const addons = order.addons || [];
      const addonNames = addons.map((a) => ADDONS[a]?.label || a).join(' + ');
      if (base && addons.includes('beans') && base.addons?.length === addons.filter((a) => a !== 'beans').length) {
        this.app.ui.toast(`That ${recipe.name} still needs its extra shot — the little cup travels beside it.`, 'warn', 4200);
      } else if (base && addons.length) {
        this.app.ui.toast(`That ${recipe.name} needs ${addonNames} for ${first}. Make one with the special request.`, 'warn', 4200);
      } else {
        this.app.ui.toast(`No ${recipe.name} on your tray. Make one at the espresso bar.`, 'warn', 3400);
      }
      return false;
    }

    if (order.dessertId && !order.dessertServed) {
      const dessert = DESSERTS[order.dessertId];
      const carried = this.coffeeMaker.getTray().some((it) => it.type === 'pastry');
      if (this.app.desserts?.stock(order.dessertId) > 0) {
        const lead = carried ? `That's a different pastry on your tray.` : `The ${dessert.name.toLowerCase()} is still in the case.`;
        this.app.ui.toast(`${lead} Pick up ${first}'s ${dessert.name.toLowerCase()} from the pastry case first.`, 'warn', 3800);
      } else {
        this.app.ui.toast(`The pastry case is out of ${dessert.name}. Restock it at the case or the market.`, 'warn', 3600);
      }
    }
    return false;
  }

  serveDrink(customer, drink) {
    const order = customer.order;
    const requested = order.addons || [];
    const wantsExtraShot = requested.includes('beans');
    const shot = wantsExtraShot ? this.coffeeMaker.findExtraShot() : null;
    if (wantsExtraShot && !shot) {
      this.app.ui.toast(`That ${RECIPES[order.drinkId].name} needs its separate extra shot cup before serving.`, 'warn', 3600);
      return false;
    }
    this.coffeeMaker.removeItem(drink.uid);
    if (shot) this.coffeeMaker.removeItem(shot.uid);
    customer.servedDrink = {
      uid: drink.uid,
      recipeId: drink.recipeId,
      quality: drink.quality,
      addons: [...(drink.addons || []), ...(shot ? ['beans'] : [])],
    };
    order.drinkServed = true;
    customer.popEmote(drink.quality >= 80 ? 'fx_heart' : 'fx_sparkle');
    customer.setHighlight(false);
    this.app.audio.play('success', 0.4);

    if (this.orderComplete(customer)) {
      return this.completeOrder(customer);
    }
    customer.setOrder(order);
    const recipe = RECIPES[order.drinkId];
    const dessert = DESSERTS[order.dessertId];
    const extras = shot ? ' + extra shot' : '';
    this.app.ui.toast(`${recipe.name}${extras} served. ${customer.name.split(' ')[0]} is still waiting on the ${dessert.name.toLowerCase()}.`, 'success', 3000);
    this.scene.refreshOrdersHud?.();
    this.app.save?.();
    return true;
  }

  // Pastries must be picked up from the display case and carried on the tray
  // to the guest; serving simply hands over the carried pastry.
  servePastry(customer, pastry) {
    const order = customer.order;
    if (!order || !order.taken || order.served) return false;
    if (!order.dessertId || order.dessertServed) return false;
    const dessert = DESSERTS[order.dessertId];
    if (!dessert) return false;
    if (!pastry || pastry.type !== 'pastry' || pastry.dessertId !== order.dessertId) return false;
    this.coffeeMaker.removeItem(pastry.uid);
    order.dessertServed = true;
    this.app.state.daily.dessertsSold += 1;
    this.app.state.stats.dessertsSold += 1;
    customer.popEmote('fx_sparkle');
    this.app.audio.play('click', 0.5);

    if (this.orderComplete(customer)) {
      return this.completeOrder(customer);
    }
    customer.setOrder(order);
    const recipe = RECIPES[order.drinkId];
    const first = customer.name.split(' ')[0];
    this.app.ui.toast(`${dessert.name} served. ${first} is still waiting on a ${recipe.name}.`, 'success', 3000);
    this.scene.refreshOrdersHud?.();
    this.app.save?.();
    return true;
  }

  completeOrder(customer) {
    const order = customer.order;
    const drink = customer.servedDrink;
    if (!drink) return false;
    order.served = true;
    customer.state = 'served';
    customer.patienceActive = false;
    customer.hideBubble();
    const patience = customer.patienceRatio();
    const payment = this.economy.serveCustomer(customer, drink, patience, order);
    customer.popEmote(drink.quality >= 80 || payment.specialsMet ? 'fx_heart' : 'fx_sparkle');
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

    const score = drink.quality + (payment.specialsMet ? 4 : 0) + (order.dessertId ? 2 : 0);
    const reaction = customer.profile.reaction
      ? score >= 82 ? customer.profile.reaction.great
        : score >= 58 ? customer.profile.reaction.ok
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
    scene.time.delayedCall(700, () => {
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
    this.releaseSeat(customer);
    this.freeQueueSlot(customer);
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
      .filter((c) => c.order && c.order.taken && !c.order.served && c.state !== 'leaving')
      .map((c) => ({
        customerId: c.uid,
        customerName: c.name,
        orderId: c.order.orderId,
        drinkId: c.order.drinkId,
        addons: [...(c.order.addons || [])],
        dessertId: c.order.dessertId || null,
        drinkServed: !!c.order.drinkServed,
        dessertServed: !!c.order.dessertServed,
        patience: c.patienceRatio(),
        state: c.state,
        isRegular: c.isRegular,
      }));
  }

  getInteractables() {
    return this.customers
      .filter((c) => c.state !== 'leaving')
      .map((c) => {
        const first = c.name.split(' ')[0];
        let label = `Talk to ${first}`;
        const o = c.order;
        const ordering = c.state === 'ordering' && !!o && !o.taken;
        // Queue spots (and no-seat guests waiting at the bar) stand at the
        // counter front around y=312. From the staff side the counter and
        // equipment sit between player and guest, so reach is measured from
        // those two positions rather than through them with a raycast.
        const atCounter = c.x >= 84 && c.x <= 696 && c.y >= 286 && c.y <= 340;
        if (ordering) label = `Take ${first}'s order`;
        else if (c.state === 'served') label = `Chat with ${first}`;
        else if (o?.taken && !o.served) {
          const drink = this.findServingDrink(c);
          const pastry = o.dessertId && !o.dessertServed ? this.findServingPastry(c) : null;
          if (!o.drinkServed && drink) label = `Serve ${RECIPES[o.drinkId].name}`;
          else if (pastry) label = `Serve ${DESSERTS[o.dessertId].name}`;
          else label = `Check on ${first}`;
        }
        return {
          id: `customer_${c.uid}`,
          kind: 'customer',
          customer: c,
          ordering,
          x: c.x,
          y: c.y - 18,
          range: 62,
          rangeFor: (px, py) => (
            atCounter && this.scene.isBehindCounter?.(px, py) ? 118 : 62
          ),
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

  // Nudge visible order bubbles apart so neighbours never hide each other's
  // order. Neighbours sharing a row slide sideways; cards that cannot fit
  // side by side lift above one another, their tails following the guest.
  resolveBubbles() {
    const active = [];
    for (const c of this.customers) {
      if (!c._layout || !c.container.visible) continue;
      if (c.state === 'leaving' || c.state === 'served') continue;
      if (!c.bubble.visible || c.bubble.alpha < 0.05) continue;
      const L = c._layout;
      active.push({
        c,
        x: c.container.x + L.left,
        y: c.container.y - 50 + L.top,
        w: L.w,
        h: L.h,
        // Solve from a clean slate each frame: starting from last frame's
        // offsets lets crowded bubbles drift further away every frame
        // (long spike tails) instead of settling at the smallest nudge.
        dx: 0,
        dy: 0,
      });
    }
    if (!active.length) return;
    if (active.length === 1) {
      active[0].c.setBubbleOffset(0, 0);
      return;
    }
    const PAD = 6;
    const MAX_DX = 62;
    const MAX_DY = -72;
    const TOP_LIMIT = 138;
    for (let pass = 0; pass < 14; pass++) {
      let moved = false;
      for (let i = 0; i < active.length; i++) {
        const a = active[i];
        for (let j = i + 1; j < active.length; j++) {
          const b = active[j];
          const ax1 = a.x + a.dx; const ay1 = a.y + a.dy;
          const bx1 = b.x + b.dx; const by1 = b.y + b.dy;
          const ox = Math.min(ax1 + a.w, bx1 + b.w) - Math.max(ax1, bx1) + PAD;
          const oy = Math.min(ay1 + a.h, by1 + b.h) - Math.max(ay1, by1) + PAD;
          if (ox <= 0 || oy <= 0) continue;
          moved = true;
          if (ox <= oy) {
            // Side by side: slide apart.
            const dir = (ax1 + a.w / 2) <= (bx1 + b.w / 2) ? -1 : 1;
            a.dx += dir * ox * 0.5;
            b.dx -= dir * ox * 0.5;
          } else {
            // Stacked: lift the higher card above the lower one.
            const upper = (ay1 + a.h / 2) <= (by1 + b.h / 2) ? a : b;
            upper.dy -= oy;
          }
        }
      }
      for (const it of active) {
        const minDx = 8 - it.x;
        const maxDx = 952 - (it.x + it.w);
        it.dx = Math.max(minDx, Math.min(maxDx, Math.max(-MAX_DX, Math.min(MAX_DX, it.dx))));
        it.dy = Math.min(0, Math.max(MAX_DY, it.dy, TOP_LIMIT - it.y));
      }
      if (!moved) break;
    }
    for (const it of active) it.c.setBubbleOffset(it.dx, it.dy);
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
