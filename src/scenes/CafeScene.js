import Phaser from 'phaser';
import { app } from '../app.js';
import { Navigation } from '../systems/Navigation.js';
import { Player } from '../entities/Player.js';
import { PlayerController } from '../systems/PlayerController.js';
import { FurnitureManager } from '../systems/FurnitureManager.js';
import { InteractionSystem } from '../systems/InteractionSystem.js';
import { CustomerManager } from '../systems/CustomerManager.js';
import { DayCycle, finalizeDay, formatClock } from '../systems/DayCycle.js';
import { BARK_LINES } from '../data/dialogue.js';
import { planForDay } from '../data/difficulty.js';

const WORLD = { x: 16, y: 96, w: 928, h: 416 };
const SPAWN = { x: 480, y: 384 };
// Day 1 opens with a longer, quiet grace period so the controls card can be
// read before the first guest walks in. Every later day starts normally.
const DAY_ONE_GRACE_MS = 12000;
const NORMAL_FIRST_SPAWN_MS = 3800;

const EQUIPMENT = [
  // key, x, y  (coordinates are the top-left of the painted unit; the
  // textures are 2× resolution and displayed at 0.5)
  { key: 'eq_prep_station', x: 100, y: 196 },
  { key: 'eq_espresso', x: 184, y: 196 },
  { key: 'eq_grinder', x: 288, y: 196 },
  { key: 'eq_syrup_rack', x: 376, y: 194 },
  { key: 'eq_register', x: 504, y: 196 },
  { key: 'eq_dessert_case', x: 556, y: 182 },
  { key: 'eq_fridge', x: 728, y: 112 },
  { key: 'eq_pantry', x: 816, y: 104 },
];

const WORLD_BUBBLE_FONT = "'Avenir Next', 'Segoe UI', system-ui, -apple-system, sans-serif";

export class CafeScene extends Phaser.Scene {
  constructor() {
    super('Cafe');
  }

  init() {
    this.isUiOpen = false;
    this.worldPaused = false;
    this.ending = false;
    this.pendingReport = null;
    this.autosaveTimer = 0;
    this.purrCooldown = 0;
    this.shownTutorials = new Set();
  }

  create() {
    this.app = app;
    app.scene = this;
    app.runStarted = true;
    const state = app.state;
    state.time = Math.max(420, Math.min(1320, state.time || 420));

    this.cameras.main.setBackgroundColor('#2b211b');
    this.add.image(0, 0, 'room').setOrigin(0, 0).setDepth(0);
    for (const eq of EQUIPMENT) {
      const img = this.add.image(eq.x, eq.y, eq.key).setOrigin(0, 0).setScale(0.5);
      img.setDepth(eq.y + img.height * 0.5);
    }
    // Corner pedal bin: static café fixture, physically solid and interactive.
    this.trashCan = this.add.image(112, 412, 'eq_trash_can').setOrigin(0, 0).setScale(0.5).setDepth(464);

    this.nav = new Navigation(960, 540);
    // The player's physics body is 18×13 and its feet sit near the bottom of
    // the sprite (body spans x±9, y-15..y-2 relative to the foot anchor). A
    // 4px grid keeps click-to-walk paths physically traversable without
    // wasting the narrow staff aisles behind the equipment, the gap beside
    // the pastry case, or the passage between the fridge and bakery display.
    // Margins are body half-extents plus half a cell (plus 1px safety) so any
    // point inside a walkable cell clears solids for the drawn body:
    // horizontal 9+2+1=12, above a solid 15+2=17, top edge 2-2=0.
    this.playerNav = new Navigation(960, 540, {
      cellSize: 4,
      margin: { left: 12, right: 12, top: 0, bottom: 17 },
      bounds: { minX: 25, maxX: 935, minY: 111, maxY: 512 },
    });
    this.physics.world.setBounds(WORLD.x, WORLD.y, WORLD.w, WORLD.h);

    this.furnitureManager = new FurnitureManager(this);
    app.furnitureManager = this.furnitureManager;

    this.player = new Player(this, SPAWN.x, SPAWN.y);
    this.player.sprite.setCollideWorldBounds(true);
    this.player.setDirection('up');
    this.playerController = new PlayerController(this, this.player);
    this.physics.add.collider(this.player.sprite, this.furnitureManager.blockGroup);

    this.interactions = new InteractionSystem(this);
    this.interactions.setStatics(this.buildInteractions());

    this.customerManager = new CustomerManager(this, {
      nav: this.nav,
      furniture: this.furnitureManager,
      coffeeMaker: app.coffee,
      economy: app.economy,
      story: app.story,
    });
    this.customerManager.spawnTimer = state.day === 1 ? DAY_ONE_GRACE_MS : NORMAL_FIRST_SPAWN_MS;

    this.dayCycle = new DayCycle(this);
    this.setupAmbience();
    this.setupLighting();
    this.setupCat();

    app.ui.setScene(this);
    this.refreshOrdersHud();
    app.ui.refreshHud();
    // Phaser only marks the scene active after create() returns, so sync the
    // touch overlay on the first frame when it can see the running scene.
    this.time.delayedCall(0, () => this.app.touch?.refresh?.());

    // Day 1 opens with a persistent controls card shown straight away; the
    // longer first-spawn timer keeps it on screen before the first guest.
    if (state.day === 1) this.tutorialStep('intro');
    // The first return to the café after a break should not feel empty.
    this.time.delayedCall(900, () => {
      if (!this.sys.isActive() || state.day === 1) return;
      app.ui.toast(`Day ${state.day}. The regulars kept your seat.`, 'info', 2800);
    });
    const plan = planForDay(state.day);
    this.time.delayedCall(4200, () => {
      if (!this.sys.isActive() || this.ending) return;
      app.ui.toast(`Today's shape: ${plan.title.toLowerCase()}. ${plan.blurb}`, 'info', 4200);
    });

    app.audio.unlock();
    app.audio.applySettings(state.settings);

    this.events.once('shutdown', () => {
      if (app.scene === this) app.scene = null;
      if (app.furnitureManager === this.furnitureManager) app.furnitureManager = null;
      app.ui.clearScene();
    });
  }

  // ------------------------------------------------------------------
  // Statics, ambience & lighting
  // ------------------------------------------------------------------
  buildInteractions() {
    const ui = this.app.ui;
    const openCoffeeForWaiting = () => {
      const orders = this.customerManager.getActiveOrders();
      const waiting = orders.find((o) => !o.drinkServed && !this.app.coffee.findDrinkFor(o.drinkId, o.addons || []));
      ui.openCoffee(waiting?.drinkId || null);
    };
    const lighting = this.app.lighting;
    const items = [
      {
        id: 'light_switch', kind: 'object',
        x: 360, y: 255, range: 62, clickRadius: 34,
        get label() { return lighting?.promptLabel?.() || 'Light switch'; },
        stand: { x: 360, y: 296 },
        // Mounted on the customer-facing side of the counter; don't let it
        // steal the prompt while the player is working behind the bar.
        available: (px, py) => py > 282,
        action: () => { lighting?.toggle?.(); },
      },
      {
        id: 'trash_can', kind: 'object',
        x: 134, y: 444, range: 76, clickRadius: 46,
        label: 'Use the bin',
        stand: { x: 174, y: 448 },
        action: () => ui.openTrash(),
      },
      {
        id: 'prep_station', kind: 'object', staffSide: true,
        x: 137, y: 226, range: 88, clickRadius: 44,
        label: 'Check the prep counter',
        stand: { x: 137, y: 298 },
        action: () => ui.openInventory(),
      },
      {
        id: 'espresso', kind: 'object', staffSide: true,
        x: 228, y: 232, range: 78, clickRadius: 46,
        label: 'Use the espresso machine',
        stand: { x: 228, y: 300 },
        action: openCoffeeForWaiting,
      },
      {
        id: 'syrup_rack', kind: 'object', staffSide: true,
        x: 414, y: 224, range: 84, clickRadius: 42,
        label: 'Use the syrup & topping bar',
        stand: { x: 414, y: 300 },
        action: openCoffeeForWaiting,
      },
      {
        id: 'grinder', kind: 'object', staffSide: true,
        x: 306, y: 232, range: 74, clickRadius: 38,
        label: 'Check the grinder',
        stand: { x: 306, y: 300 },
        action: () => {
          this.app.audio.play('grind', 0.4);
          const upgraded = this.app.state.upgrades.grinder;
          ui.toast(upgraded
            ? 'The burr grinder is dialled in beautifully. Fresh grounds, every time.'
            : 'The grinder is doing its best. A new set of burrs would make it steadier.', 'info', 3600);
        },
      },
      {
        id: 'register', kind: 'object', staffSide: true,
        x: 529, y: 232, range: 76, clickRadius: 44,
        label: 'Open the register',
        stand: { x: 529, y: 300 },
        action: () => ui.openShop('restock'),
      },
      {
        id: 'dessert_case', kind: 'object', staffSide: true,
        x: 620, y: 222, range: 86, clickRadius: 66,
        label: 'Visit the pastry case',
        stand: { x: 620, y: 302 },
        action: () => {
          this.tutorialStep('caseHint');
          ui.openDessert();
        },
      },
      {
        id: 'fridge', kind: 'object',
        x: 760, y: 168, range: 74, clickRadius: 44,
        label: 'Look in the fridge',
        stand: { x: 760, y: 224 },
        action: () => ui.openInventory(),
      },
      {
        id: 'pantry', kind: 'object',
        x: 872, y: 148, range: 70, clickRadius: 48,
        label: 'Browse the pantry',
        stand: { x: 872, y: 200 },
        action: () => ui.openShop('restock'),
      },
      {
        id: 'menu_board', kind: 'object',
        x: 384, y: 120, range: 76, clickRadius: 54,
        label: 'Read the menu board',
        stand: { x: 384, y: 152 },
        action: () => ui.openRecipes(),
      },
      {
        id: 'door', kind: 'object',
        x: 480, y: 508, range: 78, clickRadius: 44,
        label: 'Close up for the day',
        stand: { x: 480, y: 496 },
        action: () => this.askCloseEarly(),
      },
      {
        id: 'cat', kind: 'object',
        // The cat naps on the bakery display; the player reaches across its
        // front from y≈316 (their body blocks against the display at y=301),
        // so the reach leaves room for that solid counter between them.
        x: 852, y: 234, range: 98, clickRadius: 38,
        label: 'Pet the café cat',
        stand: { x: 852, y: 322 },
        // The cat naps on the display top; petting it only makes sense from
        // the customer side. Without this, standing at the pantry (behind the
        // display) picked the cat over the pantry itself.
        available: (px, py) => py > 290,
        action: () => this.petCat(),
      },
    ];
    return items;
  }

  setupAmbience() {
    // A little steam curling above the espresso machine.
    this.steamTimer = this.time.addEvent({
      delay: 820,
      loop: true,
      callback: () => {
        if (this.isUiOpen || this.ending) return;
        const puff = this.add.image(218 + Math.random() * 24, 198, 'fx_steam')
          .setScale(0.9 + Math.random() * 0.7)
          .setAlpha(0.55)
          .setDepth(2450)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({
          targets: puff,
          y: 150 - Math.random() * 16,
          x: puff.x + (Math.random() - 0.5) * 18,
          alpha: 0,
          scale: puff.scale + 0.9,
          duration: 2200 + Math.random() * 900,
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy(),
        });
      },
    });

    // A few dust motes caught in the window light.
    for (let i = 0; i < 10; i++) {
      const mote = this.add.image(
        120 + Math.random() * 700,
        140 + Math.random() * 250,
        'fx_dust',
      ).setAlpha(0.1 + Math.random() * 0.16).setScale(0.5 + Math.random() * 0.7).setDepth(6400);
      this.tweens.add({
        targets: mote,
        y: mote.y - 22 - Math.random() * 30,
        x: mote.x + (Math.random() - 0.5) * 20,
        alpha: 0.02,
        duration: 7000 + Math.random() * 7000,
        delay: Math.random() * 5000,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.add.image(0, 0, 'vignette').setOrigin(0).setAlpha(0.55).setDepth(7800);

    // Warm pools of window light.
    for (const spot of [[150, 300, 2.6, 0.12], [780, 280, 2.4, 0.1]]) {
      const glow = this.add.image(spot[0], spot[1], 'fx_glow')
        .setScale(spot[2])
        .setAlpha(spot[3])
        .setDepth(6340)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: glow,
        alpha: { from: spot[3] * 0.8, to: spot[3] * 1.3 },
        duration: 3200,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  setupLighting() {
    this.app.lighting.attach(this);
  }

  setLighting(phase, instant = false) {
    // Lighting follows the light switch + the café clock (see LightingManager).
    this.app.lighting?.refresh(phase, instant);
  }

  setupCat() {
    // Curled up on the sideboard between the jam jars and the kettle.
    this.cat = this.add.image(852, 242, 'cat_sleep')
      .setOrigin(0.5, 1)
      .setScale(0.5)
      .setDepth(244);
    this.tweens.add({
      targets: this.cat,
      scaleY: { from: 0.5, to: 0.53 },
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // Visual + tactile confirmation when something is dropped in the bin.
  trashFeedback() {
    if (!this.trashCan) return;
    this.tweens.killTweensOf(this.trashCan);
    this.trashCan.setAngle(0).setScale(0.5);
    this.tweens.add({
      targets: this.trashCan,
      angle: { from: -7, to: 7 },
      scaleX: 0.54,
      scaleY: 0.47,
      duration: 75,
      yoyo: true,
      repeat: 3,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (!this.trashCan) return;
        this.trashCan.setAngle(0).setScale(0.5);
      },
    });
    const x = this.trashCan.x + 22;
    const y = this.trashCan.y + 12;
    const spark = this.add.image(x, y, 'fx_sparkle').setDepth(9000).setScale(0.9);
    this.tweens.add({
      targets: spark,
      y: y - 26,
      alpha: 0,
      scale: 1.7,
      duration: 720,
      ease: 'Sine.easeOut',
      onComplete: () => spark.destroy(),
    });
    this.showWorldBubble(x, y - 22, 'Binned!', 1100);
  }

  petCat() {
    if (this.purrCooldown > 0) {
      this.app.ui.toast('The cat is asleep. Deeply, professionally asleep.', 'info', 2200);
      return;
    }
    this.purrCooldown = 12;
    this.app.audio.play('meow', 0.45);
    this.showWorldBubble(this.cat.x, this.cat.y - 18, '*purrrrrr*', 2400);
    this.customerManager.customers.forEach((c) => {
      if (c.state === 'seated' && Math.random() < 0.25) c.popEmote('fx_heart');
    });
  }

  // ------------------------------------------------------------------
  // Interactions
  // ------------------------------------------------------------------
  askCloseEarly() {
    const state = this.app.state;
    if (this.app.lighting?.isOn) {
      this.app.audio.play('error', 0.35);
      this.app.ui.toast('The café lights are still on. Switch them off at the counter switch before closing up.', 'warn', 4200);
      return;
    }
    this.app.ui.confirm({
      header: 'The front door',
      title: 'Hang the closed sign?',
      copy: `It is ${formatClock(state.time)}. Closing early ends the day now — you will still see the day's ledger and keep everything you earned.`,
      confirmLabel: 'Close up',
      cancelLabel: 'Keep serving',
      onConfirm: () => this.endDay(true),
    });
  }

  tutorialStep(step) {
    if (!step || this.shownTutorials.has(step)) return;
    this.shownTutorials.add(step);
    if (step === 'intro') {
      // Stays visible through the Day 1 arrival grace period; dismissed as
      // the first guest arrives.
      this.app.ui.showDayOneGuide();
      return;
    }
    const touch = !!this.app.layout?.isTouchLike;
    const copy = {
      stepped: touch
        ? 'Nice. The espresso machine is at the counter — tap Interact (or the machine itself) when you are close.'
        : 'Nice. The espresso machine is at the counter — press E when you are close.',
      madeCoffee: touch
        ? 'One cup on the tray. Carry it to the guest who ordered it and tap Interact (or the guest) to serve.'
        : 'One cup on the tray. Carry it to the guest who ordered it and press E to serve.',
      servedOne: 'That is the whole rhythm of the place. Coffee, conversation, repeat.',
      openedShop: 'Restocking before the afternoon rush is a kindness to your future self.',
      caseHint: 'The pastry case! Pick up the pastry a guest asked for and carry it on your tray to serve. Use +1 to order more from the bakery when stock runs low.',
    }[step];
    if (copy) this.time.delayedCall(2600, () => this.app.ui.toast(copy, 'info', 4200));
  }

  focusCustomer(uid) {
    if (!uid) return;
    this.interactions.requestInteract(`customer_${uid}`);
  }

  // True when the player is on the staff side of the service counter (the
  // strip behind the equipment, the left entry, or the passage beside the
  // pastry case), as opposed to the customer floor in front of the counter.
  isBehindCounter(x, y) {
    return x > 40 && x < 716 && y < 250;
  }

  refreshOrdersHud() {
    this.app.ui?.refreshHud();
  }

  floatMoney(x, y, amount, happy = true) {
    this.app.ui?.floatMoney(x, y - 30, amount, happy);
  }

  showCustomerLine(customer, line) {
    if (!customer || !line) return;
    this.showWorldBubble(customer.x, customer.y - 92, line, 4200);
  }

  showWorldBubble(x, y, text, duration = 3200) {
    const label = this.add.text(0, 0, text, {
      fontFamily: WORLD_BUBBLE_FONT,
      fontSize: '13px',
      fontStyle: '600',
      color: '#2b211b',
      align: 'center',
      wordWrap: { width: 212, useAdvancedWrap: true },
      lineSpacing: 2,
      resolution: 2,
    }).setOrigin(0.5, 0);
    const padX = 12;
    const padTop = 9;
    const padBottom = 9;
    const w = Math.round(Math.max(54, Math.min(238, label.width + padX * 2)));
    const h = Math.round(label.height + padTop + padBottom + 2);
    label.setPosition(0, -h + padTop + 1);

    const bg = this.add.graphics();
    // soft drop shadow
    bg.fillStyle(0x1a120d, 0.22);
    bg.fillRoundedRect(-w / 2 + 2, -h + 3, w, h, 11);
    bg.fillTriangle(-5 + 2, 1 + 3, 5 + 2, 1 + 3, 2, 9);
    // card + accent
    bg.fillStyle(0xfff7e8, 0.985);
    bg.fillRoundedRect(-w / 2, -h, w, h, 11);
    bg.fillStyle(0xd69a62, 0.9);
    bg.fillRoundedRect(-w / 2, -h, w, 4, { tl: 11, tr: 11, bl: 0, br: 0 });
    // tail
    bg.fillStyle(0xfff7e8, 0.985);
    bg.fillTriangle(-6, -1, 6, -1, 0, 8);
    bg.lineStyle(1.6, 0x2b211b, 0.92);
    bg.strokeRoundedRect(-w / 2, -h, w, h, 11);
    bg.lineBetween(-6, -1.4, 0, 8);
    bg.lineBetween(6, -1.4, 0, 8);

    const container = this.add.container(x, y).setDepth(9000).setAlpha(0);
    container.add([bg, label]);
    this.tweens.add({
      targets: container,
      alpha: 1,
      y: y - 8,
      duration: 200,
      ease: 'Back.easeOut',
    });
    this.time.delayedCall(duration, () => {
      if (!container.scene) return;
      this.tweens.add({
        targets: container,
        alpha: 0,
        y: container.y - 12,
        duration: 280,
        onComplete: () => container.destroy(),
      });
    });
    return container;
  }

  quickChat(customer) {
    if (!customer) return;
    const lines = [
      ...(customer.profile?.regularLines || []),
      ...BARK_LINES.thanks,
      'The light in here is lovely today.',
      'I am in no hurry. That is the whole point.',
    ];
    const line = lines[Math.floor(Math.random() * lines.length)];
    this.showCustomerLine(customer, line);
    this.app.audio.play('heart', 0.2);
  }

  onFurnitureChanged() {
    // Nav grid rebuilds inside the furniture manager; drop any seat
    // reservations for furniture that no longer exists and keep HUD in sync.
    this.customerManager?.pruneSeatOwners?.();
    this.app.ui?.refreshHud();
  }

  setUiOpen(open) {
    this.isUiOpen = !!open;
    if (open) {
      this.player?.sprite.body.setVelocity(0, 0);
      this.playerController?.cancelAuto();
      this.interactions?.update();
    }
    this.app.audio?.play(open ? 'page' : 'click', 0.25);
    this.app.touch?.refresh?.();
  }

  // ------------------------------------------------------------------
  // Day flow
  // ------------------------------------------------------------------
  endDay(early = false) {
    if (this.ending) return;
    this.ending = true;
    this.app.touch?.refresh?.();
    this.dayCycle.finish();
    this.app.ui.clearPrompt();
    this.app.ui.closeModals();
    this.app.ui.dialogueUI.close(true);
    this.customerManager.dismissAll(early);
    this.app.audio.play('close', 0.8);
    this.cameras.main.fadeOut(1200, 18, 13, 10);
    const report = finalizeDay(this.app, early);
    this.pendingReport = report;
    this.time.delayedCall(1250, () => {
      this.cameras.main.fadeIn(500, 18, 13, 10);
      this.app.ui.showReport(report, () => {
        this.pendingReport = null;
        this.app.nextDay();
      });
    });
  }

  getDayNotes() {
    const s = this.app.state;
    const lines = [
      `Served ${s.daily.served} guests and made ${s.daily.drinks} drinks.`,
      `${s.daily.correct} cups landed right; ${s.daily.incorrect} did not.`,
      `${s.daily.dessertsSold || 0} pastries carried over from the case.`,
      `${s.daily.specialsFulfilled || 0} of ${s.daily.specialsOffered || 0} special requests fulfilled.`,
      `${s.daily.lost} guests left before their order arrived.`,
      `Revenue ${s.daily.revenue.toFixed(2)} with ${s.daily.tips.toFixed(2)} in tips.`,
    ];
    return `<div class="report-lines">${lines.map((l) => `<div class="report-line"><span class="line-dot"></span>${l}</div>`).join('')}</div>`;
  }

  // ------------------------------------------------------------------
  // Frame
  // ------------------------------------------------------------------
  update(time, delta) {
    if (!this.player) return;
    const dt = Math.min(64, delta);
    this.purrCooldown = Math.max(0, this.purrCooldown - delta / 1000);

    this.playerController.update(dt);
    this.player.update(dt);
    this.player.setTray(this.app.state.tray || []);

    if (!this.isUiOpen && !this.ending) {
      this.dayCycle.update(dt);
      this.customerManager.update(dt);
      this.customerManager.handleServedTimers(dt);
    }

    this.interactions.update();
    this.app.lighting?.update(dt);
    this.app.ui.tick(dt);
    this.refreshOrdersHudThrottled(dt);

    this.autosaveTimer += dt;
    if (this.autosaveTimer >= 30000 && !this.isUiOpen) {
      this.autosaveTimer = 0;
      this.app.save();
    }
  }

  refreshOrdersHudThrottled(dt) {
    this._hudTimer = (this._hudTimer || 0) + dt;
    if (this._hudTimer < 700) return;
    this._hudTimer = 0;
    this.app.ui.updateOrders?.(false);
    this.app.ui.updateClock?.();
    this.app.ui.refreshTray?.();
  }
}
