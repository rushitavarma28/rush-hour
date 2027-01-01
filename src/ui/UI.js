import { bus } from '../game/EventBus.js';
import { INGREDIENTS, INGREDIENT_ORDER, RECIPES, RECIPE_ORDER, STARTING_RECIPES, DESSERTS, DESSERT_ORDER, ADDONS } from '../data/recipes.js';
import { FURNITURE, FURNITURE_ORDER } from '../data/furniture.js';
import { UPGRADES } from '../data/upgrades.js';
import { hasSave, loadSave, saveSettings, ensureRecipeUnlocks } from '../systems/SaveManager.js';
import { formatClock, phaseLabel, phaseFor } from '../systems/DayCycle.js';
import { CoffeeUI } from './CoffeeUI.js';
import { DialogueUI } from './DialogueUI.js';
import { ShopUI } from './ShopUI.js';
import { ReportUI } from './ReportUI.js';
import { DessertUI } from './DessertUI.js';
import { esc, money, icon, el, qualityClass } from './helpers.js';
import { trayItemType, trayItemName } from '../systems/CoffeeMaker.js';

export class UI {
  constructor(app, root) {
    this.app = app;
    this.root = root;
    this.scene = null;
    this.modals = [];
    this.dialogueOpen = false;
    this.reportOpen = false;
    this.placement = null;
    this.tickAcc = 0;
    this._orderKey = '';
    this._promptLabel = '';
    this._menuKeyHandler = (event) => this.onMenuKey(event);
    document.addEventListener('keydown', this._menuKeyHandler);

    root.innerHTML = '';
    this.menuLayer = el('<div class="ui-screen" style="z-index:8"></div>');
    this.hudLayer = el('<div class="hud" style="display:none"></div>');
    this.promptLayer = el('<div class="ui-screen" style="z-index:6;pointer-events:none"></div>');
    this.floatLayer = el('<div class="ui-screen" style="z-index:7;pointer-events:none"></div>');
    this.modalLayer = el('<div class="ui-screen" style="z-index:20"></div>');
    this.dialogueLayer = el('<div style="z-index:24"></div>');
    this.reportLayer = el('<div style="z-index:26"></div>');
    this.placeLayer = el('<div class="ui-screen" style="z-index:22;pointer-events:none"></div>');
    this.toastLayer = el('<div class="toast-stack"></div>');
    root.append(this.menuLayer, this.hudLayer, this.promptLayer, this.floatLayer, this.modalLayer, this.dialogueLayer, this.reportLayer, this.placeLayer, this.toastLayer);

    this.promptEl = el(`<div class="interact-prompt" style="display:none"><span class="prompt-key">E</span><span class="prompt-text"></span></div>`);
    this.promptLayer.append(this.promptEl);

    this.coffeeUI = new CoffeeUI(this);
    this.dialogueUI = new DialogueUI(this);
    this.shopUI = new ShopUI(this);
    this.reportUI = new ReportUI(this);
    this.dessertUI = new DessertUI(this);

    this.root.addEventListener('pointerdown', (event) => {
      const target = event.target.closest('button');
      if (!target || target.disabled) return;
      this.app.audio?.unlock();
      this.app.audio?.play('click', 0.5);
    });
    this.root.addEventListener('pointerover', (event) => {
      const target = event.target.closest('button');
      if (!target || target.disabled) return;
      this.app.audio?.play('hover', 0.18);
    });

    bus.on('tray:changed', () => this.refreshHud());
    bus.on('hud:refresh', () => this.refreshHud());
  }

  // ------------------------------------------------------------------
  // Scene lifecycle
  // ------------------------------------------------------------------
  setScene(scene) {
    this.scene = scene;
    this.hideMenu();
    this.hideHud();
    this.buildHud();
    this.hudLayer.style.display = 'block';
    this.refreshHud();
    this.clearPrompt();
    this.syncPause();
  }

  clearScene() {
    this.scene = null;
    this.clearDayOneGuide();
    this.hideHud();
    this.closeModals();
    this.dialogueUI.close(true);
    this.clearPrompt();
    this.app.touch?.refresh?.();
  }

  showHud() { if (this.scene) this.hudLayer.style.display = 'block'; }
  hideHud() { this.hudLayer.style.display = 'none'; }

  syncPause() {
    if (!this.scene) return;
    const blocked = this.modals.length > 0 || this.dialogueOpen || this.reportOpen || !!this.placement || this.coffeeUI.open || this.dessertUI.open;
    this.scene.setUiOpen?.(blocked);
  }

  markDialogue(open) {
    this.dialogueOpen = open;
    this.syncPause();
  }

  markReport(open) {
    this.reportOpen = open;
    this.syncPause();
  }

  // ------------------------------------------------------------------
  // HUD
  // ------------------------------------------------------------------
  buildHud() {
    const s = this.app.state;
    const stock = INGREDIENT_ORDER.map((id) => `
      <div class="stock-chip" data-stock="${id}" title="${esc(INGREDIENTS[id].name)}">
        ${icon(this.app, 'ingredients', id)}
        <span class="qty">0</span>
      </div>`).join('');
    const actions = [
      ['inventory', 'ui', 'book', 'Pack'],
      ['recipes', 'ui', 'cup', 'Recipes'],
      ['shop', 'ui', 'market', 'Shop'],
      ['arrange', 'ui', 'arrange', 'Arrange'],
      ['dessert', 'ui', 'dessert', 'Pastry'],
      ['pause', 'logo', null, 'Menu'],
    ].map(([id, group, iconId, label]) => `
      <button class="action-btn" data-action="${id}" title="${label}">
        ${iconId ? icon(this.app, group, iconId, 'icon') : `<img class="icon" src="${this.app.icons?.logo || ''}" alt="" />`}
        ${id === 'dessert' ? '<span class="badge" data-badge="dessert" style="display:none"></span>' : ''}
        <span>${label}</span>
      </button>`).join('');

    this.hudLayer.innerHTML = `
      <div class="hud-top">
        <div class="hud-card hud-day">
          <div class="day-block">
            <div class="day-label">Day</div>
            <div class="day-value" id="hud-day">Day ${s.day}</div>
          </div>
          <div class="time-block" data-action="pause" title="Open the menu">
            <div class="clock"><span class="sun" id="hud-sun"></span><span id="hud-clock">7:00 AM</span></div>
            <div class="phase" id="hud-phase">Morning</div>
          </div>
        </div>
        <div class="hud-orders" id="hud-orders"></div>
        <div class="hud-card hud-money">
          <div class="stat">
            <span class="stat-label"><span class="coin"></span> Money</span>
            <span class="stat-value" id="hud-money">$0</span>
          </div>
          <div class="stat">
            <span class="stat-label"><span class="heart">♥</span> Reputation</span>
            <span class="stat-value" style="display:flex;align-items:center;gap:6px">
              <span id="hud-rep">50</span>
              <span class="rep-meter"><span class="rep-bar"><i id="hud-repbar" style="width:50%"></i></span></span>
            </span>
          </div>
        </div>
      </div>
      <div class="hud-bottom">
        <div class="stock-panel">
          <span class="stock-label">Stock</span>
          ${stock}
        </div>
        <div class="tray-panel" id="hud-tray">
          <span class="tray-label">Tray</span>
          <span class="tray-empty">empty</span>
        </div>
        <div class="action-cluster">${actions}</div>
      </div>
    `;

    this.hudLayer.querySelectorAll('[data-action]').forEach((node) => {
      node.addEventListener('click', () => {
        const action = node.dataset.action;
        if (action === 'inventory') this.openInventory();
        else if (action === 'recipes') this.openRecipes();
        else if (action === 'shop') this.openShop('restock');
        else if (action === 'arrange') this.openArrange();
        else if (action === 'dessert') this.openDessert();
        else if (action === 'pause') this.openPause();
      });
    });
  }

  refreshHud() {
    if (!this.scene || !this.hudLayer) return;
    const s = this.app.state;
    const day = this.hudLayer.querySelector('#hud-day');
    if (day) day.textContent = `Day ${s.day}`;
    const moneyEl = this.hudLayer.querySelector('#hud-money');
    if (moneyEl) moneyEl.textContent = money(s.money);
    const repEl = this.hudLayer.querySelector('#hud-rep');
    if (repEl) repEl.textContent = Math.round(s.reputation);
    const repBar = this.hudLayer.querySelector('#hud-repbar');
    if (repBar) repBar.style.width = `${Math.max(0, Math.min(100, s.reputation))}%`;
    for (const id of INGREDIENT_ORDER) {
      const chip = this.hudLayer.querySelector(`[data-stock="${id}"]`);
      if (!chip) continue;
      const qty = s.inventory[id] || 0;
      chip.classList.toggle('low', qty <= 3);
      chip.querySelector('.qty').innerHTML = `${qty}${qty <= 3 ? '<small>!</small>' : ''}`;
    }
    // Pastry button glows when someone is waiting on a dessert.
    const pendingDesserts = (this.scene?.customerManager?.getActiveOrders?.() || [])
      .filter((o) => o.dessertId && !o.dessertServed).length;
    const dessertBtn = this.hudLayer.querySelector('[data-action="dessert"]');
    const dessertBadge = this.hudLayer.querySelector('[data-badge="dessert"]');
    if (dessertBadge) {
      dessertBadge.textContent = pendingDesserts > 9 ? '9+' : String(pendingDesserts);
      dessertBadge.style.display = pendingDesserts > 0 ? 'block' : 'none';
    }
    dessertBtn?.classList.toggle('highlight', pendingDesserts > 0);
    this.refreshTray();
    this.updateClock();
    this.updateOrders(true);
  }

  refreshTray() {
    if (!this.scene) return;
    const trayEl = this.hudLayer.querySelector('#hud-tray');
    if (!trayEl) return;
    const coffee = this.app.coffee;
    const tray = this.app.state.tray || [];
    const limit = coffee.trayLimit();
    const full = tray.length >= limit;
    const slots = [];
    for (let i = 0; i < limit; i++) {
      const item = tray[i];
      if (!item) {
        slots.push(`<span class="tray-slot empty" title="Open tray slot (${i + 1} of ${limit})"></span>`);
        continue;
      }
      const type = trayItemType(item);
      const name = trayItemName(item);
      const detail = type === 'extrashot'
        ? 'Extra shot in its own cup · serve with the matching drink'
        : type === 'pastry'
          ? `${name} · carried from the pastry case`
          : `${name}${item.quality != null ? ` · ${item.quality}% quality` : ''}`;
      const tex = type === 'pastry'
        ? icon(this.app, 'desserts', item.dessertId)
        : type === 'extrashot'
          ? icon(this.app, 'drinks', 'espresso')
          : icon(this.app, 'drinks', item.recipeId);
      const badge = type === 'drink'
        ? `<span class="quality ${qualityClass(item.quality)}"></span>`
        : `<span class="slot-kind">${type === 'pastry' ? 'P' : 'S'}</span>`;
      slots.push(`<div class="tray-drink tray-${type}" data-uid="${esc(item.uid)}" data-type="${type}" title="${esc(detail)}">
        ${tex}
        ${(item.addons || []).length ? '<span class="tray-plus" title="Special request in this drink">+</span>' : ''}
        ${badge}
      </div>`);
    }
    trayEl.classList.toggle('full', full);
    trayEl.innerHTML = `<span class="tray-label">Tray <b>${tray.length}/${limit}</b>${full ? ' <em>full</em>' : ''}</span><div class="tray-slots">${slots.join('')}</div>`;
    trayEl.querySelectorAll('.tray-drink').forEach((node) => {
      node.addEventListener('click', () => {
        const item = (this.app.state.tray || []).find((d) => d.uid === node.dataset.uid);
        if (!item) return;
        const type = trayItemType(item);
        const name = trayItemName(item);
        const detail = type === 'extrashot'
          ? 'Extra shot in its own cup — it has to go out alongside the matching drink. Take it to the bin in the café corner to discard it.'
          : type === 'pastry'
            ? `${name} — carry it to the guest who ordered it, or discard it at the bin in the café corner.`
            : `${name}${item.quality != null ? ` · ${item.quality}% quality` : ''} — carry it to a waiting guest, or discard it at the bin in the café corner.`;
        this.toast(detail, 'info', 3400);
      });
    });
  }

  // ------------------------------------------------------------------
  // Trash can: discard wrongly made items, freeing tray slots
  // ------------------------------------------------------------------
  openTrash() {
    if (!this.scene) return;
    if (this.trashModal) {
      this.renderTrashBody();
      return;
    }
    this.trashModal = this.openWindow({
      title: 'The Bin',
      sub: 'scraps & second thoughts',
      cls: 'trash-window',
      body: '<div class="trash-body"></div>',
      footer: '<span class="trash-note">Discarded items free their tray slots and never count toward a guest\'s order.</span><button class="btn small" data-close>Close</button>',
      icon: icon(this.app, 'ui', 'trash', 'header-icon'),
      onClose: () => {
        this.trashModal = null;
      },
    });
    this.renderTrashBody();
  }

  renderTrashBody() {
    const modal = this.trashModal;
    if (!modal) return;
    const body = modal.wrap.querySelector('.trash-body');
    if (!body) return;
    const coffee = this.app.coffee;
    const tray = this.app.state.tray || [];
    const sub = modal.wrap.querySelector('.window-sub');
    if (sub) sub.textContent = `tray ${tray.length}/${coffee.trayLimit()} · ${coffee.trayFree()} free`;
    if (!tray.length) {
      body.innerHTML = `<div class="trash-empty">${icon(this.app, 'ui', 'trash', 'trash-empty-icon')}<div><b>Nothing to bin.</b><span>Your tray is empty (0/${coffee.trayLimit()}). Wrong drinks, extra cups and unwanted pastries can be dropped in here.</span></div></div>`;
      return;
    }
    body.innerHTML = `
      <div class="trash-intro">Choose an item from your tray to drop in the bin. The slot frees up straight away, and the item is gone for good.</div>
      <div class="trash-list">
        ${tray.map((item) => {
          const type = trayItemType(item);
          const name = trayItemName(item);
          const tex = type === 'pastry'
            ? icon(this.app, 'desserts', item.dessertId)
            : type === 'extrashot'
              ? icon(this.app, 'drinks', 'espresso')
              : icon(this.app, 'drinks', item.recipeId);
          const detail = type === 'pastry'
            ? 'Pastry from the display case'
            : type === 'extrashot'
              ? 'Extra shot in its own cup'
              : `${RECIPES[item.recipeId]?.name || 'Drink'}${(item.addons || []).length ? ` + ${item.addons.map((a) => ADDONS[a]?.label || a).join(' + ')}` : ''} · ${item.quality ?? 0}% quality`;
          return `<div class="trash-row">
            <span class="trash-row-icon">${tex}</span>
            <span class="trash-row-copy"><b>${esc(name)}</b><span>${esc(detail)}</span></span>
            <button class="btn tiny danger" data-bin="${esc(item.uid)}" title="Discard this item">Bin it</button>
          </div>`;
        }).join('')}
      </div>
      <div class="trash-footer-row">
        <span>Removing an item will never mark an order as served.</span>
        <button class="btn small" data-empty-tray ${tray.length ? '' : 'disabled'}>${icon(this.app, 'ui', 'trash', 'inline-icon')} Empty the whole tray</button>
      </div>
    `;
    body.querySelectorAll('[data-bin]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = this.app.coffee.discardItem(button.dataset.bin);
        if (item) {
          this.refreshHud();
          this.renderTrashBody();
        }
      });
    });
    body.querySelector('[data-empty-tray]')?.addEventListener('click', () => {
      const items = [...(this.app.state.tray || [])];
      if (!items.length) return;
      this.confirm({
        title: 'Empty the whole tray?',
        copy: `${items.length} item${items.length > 1 ? 's' : ''} will go in the bin. Nothing will count toward a guest's order.`,
        confirmLabel: 'Bin everything',
        danger: true,
        onConfirm: () => {
          items.forEach((item) => this.app.coffee.removeItem(item.uid));
          this.app.audio.play('trash', 0.6);
          this.toast(`Binned ${items.length} item${items.length > 1 ? 's' : ''}. Tray 0/${this.app.coffee.trayLimit()}.`, 'success', 2600);
          this.app.scene?.trashFeedback?.();
          this.refreshHud();
          this.renderTrashBody();
        },
      });
    });
  }

  updateClock() {
    if (!this.scene) return;
    const s = this.app.state;
    const clock = this.hudLayer.querySelector('#hud-clock');
    const phase = this.hudLayer.querySelector('#hud-phase');
    const sun = this.hudLayer.querySelector('#hud-sun');
    if (clock) clock.textContent = formatClock(s.time);
    if (phase) {
      const p = phaseLabel(s.time);
      const lights = this.app.lighting;
      let label = p;
      if (lights?.isClosing(s.time)) label = s.lightsOn ? 'Closing · lights on' : 'Closing';
      else if (p === 'Evening') label = `Evening · lamps ${s.lightsOn ? 'on' : 'off'}`;
      phase.textContent = label;
      phase.classList.toggle('lights-on', !!s.lightsOn);
      phase.classList.toggle('lights-warn', !!s.lightsOn && !!lights?.isClosing(s.time));
    }
    if (sun) sun.classList.toggle('evening', phaseFor(s.time) === 'evening');
  }

  updateOrders(force = false) {
    if (!this.scene) return;
    const ordersEl = this.hudLayer.querySelector('#hud-orders');
    if (!ordersEl) return;
    const orders = this.scene.customerManager?.getActiveOrders?.() || [];
    const key = orders.map((o) => [
      o.customerId, o.drinkId, o.dessertId || '', (o.addons || []).join('+'),
      o.drinkServed ? 'd' : '', o.dessertServed ? 'p' : '', Math.round(o.patience * 20),
    ].join(':')).join('|');
    if (!force && key === this._orderKey) return;
    this._orderKey = key;
    if (!orders.length) {
      ordersEl.innerHTML = '';
      return;
    }
    // Show every waiting guest; in a real rush the tickets squeeze a little
    // rather than hiding someone's order off the edge of the screen.
    ordersEl.innerHTML = orders.slice(0, 6).map((o) => {
      const recipe = RECIPES[o.drinkId];
      const drinkReady = !o.drinkServed && this.app.coffee.findDrinkFor(o.drinkId, o.addons || []);
      const dessert = o.dessertId ? DESSERTS[o.dessertId] : null;
      const dessertStock = dessert ? this.app.desserts?.stock(o.dessertId) || 0 : 0;
      const carryingDessert = dessert
        ? (this.app.coffee.getTray() || []).some((it) => trayItemType(it) === 'pastry' && it.dessertId === o.dessertId)
        : false;
      const ready = (o.drinkServed || drinkReady) && (!dessert || o.dessertServed || carryingDessert);
      const p = Math.round(o.patience * 100);
      const cls = p < 25 ? 'low' : p < 55 ? 'warn' : '';
      const name = o.customerName.split(' ')[0];
      const addonText = (o.addons || []).map((a) => ADDONS[a]?.label || a).join(' + ');
      const allDone = o.drinkServed && (!dessert || o.dessertServed);
      const extras = [];
      if (addonText) {
        extras.push(`<span class="ticket-pill special" title="Special request: ${esc(addonText)}">＋ ${esc(addonText)}</span>`);
      }
      if (dessert) {
        const dCls = o.dessertServed ? 'done' : carryingDessert ? 'on-tray' : dessertStock > 0 ? '' : 'wait';
        const dTitle = `${dessert.name}${o.dessertServed ? ' served' : carryingDessert ? ' · on your tray' : dessertStock > 0 ? ' · in the pastry case — pick it up and carry it over' : ' · sold out'}`;
        const dNote = o.dessertServed ? ' ✓' : carryingDessert ? ' · carrying' : dessertStock > 0 ? '' : ' · out';
        extras.push(`<span class="ticket-pill ${dCls}" title="${esc(dTitle)}">${icon(this.app, 'desserts', o.dessertId)}${esc(dessert.name)}${dNote}</span>`);
      }
      const rows = [
        `<div class="ticket-drink ${o.drinkServed ? 'done' : ''}">${icon(this.app, 'drinks', o.drinkId)} <span>${o.drinkServed ? '✓ ' : ''}${esc(recipe.name)}</span></div>`,
        extras.length ? `<div class="ticket-extras">${extras.join('')}</div>` : '',
      ].join('');
      return `<button class="order-ticket ${allDone ? 'settling' : ''}" data-customer="${esc(o.customerId)}" style="--ticket-color:${o.isRegular ? '#8ba382' : '#d69a62'}">
        <div class="ticket-top"><span class="ticket-name">${esc(name)}</span></div>
        ${rows}
        <div class="patience"><i class="${cls}" style="width:${p}%"></i></div>
        ${ready ? '<span class="ticket-ready">READY</span>' : ''}
      </button>`;
    }).join('');
    ordersEl.querySelectorAll('.order-ticket').forEach((node) => {
      node.addEventListener('click', () => this.scene.focusCustomer?.(node.dataset.customer));
    });
  }

  tick(dtMs) {
    this.tickAcc += dtMs;
    if (this.tickAcc < 180) return;
    this.tickAcc = 0;
    this.updateClock();
    this.updateOrders(false);
  }

  // ------------------------------------------------------------------
  // Prompt / toast / floating money
  // ------------------------------------------------------------------
  setPrompt(label) {
    if (!label) { this.clearPrompt(); return; }
    if (this._promptLabel === label) return;
    this._promptLabel = label;
    const text = this.promptEl.querySelector('.prompt-text');
    if (text) text.textContent = label;
    this.promptEl.style.display = 'flex';
    this.app.touch?.setPrompt?.(label);
  }

  clearPrompt() {
    this._promptLabel = '';
    if (this.promptEl) this.promptEl.style.display = 'none';
    this.app.touch?.setPrompt?.('');
  }

  touchCopy() {
    return !!this.app.layout?.isTouchLike;
  }

  // Day 1 only: a persistent controls card that stays up through the opening
  // grace period so new players can read the basics before the first guest.
  showDayOneGuide() {
    if (!this.scene || this.day1Guide) return;
    const touch = this.touchCopy();
    const node = el(`<div class="toast info day1-guide">
      <div class="guide-title">Day 1 · A fresh pot, an open door, and a whole day ahead.</div>
      <div class="guide-controls">${touch
        ? '<b>Joystick</b> to move · tap the floor to walk · <b>Interact</b> (or tap a station) to use it'
        : '<b>WASD</b> or arrows to move · click the floor to walk · <b>E</b> to interact · <b>Esc</b> for the menu'}</div>
      <div class="guide-steps">${touch
        ? 'Use the joystick to walk to the counter, then tap the sparkling Interact button to use the espresso machine.'
        : 'Walk with WASD or click the floor. Stand near the counter and press E to use the espresso machine.'}</div>
    </div>`);
    node.style.animation = 'toast-in 0.2s ease-out forwards';
    this.toastLayer.append(node);
    this.day1Guide = node;
  }

  clearDayOneGuide(fade = false) {
    const node = this.day1Guide;
    if (!node) return;
    this.day1Guide = null;
    if (!fade) {
      node.remove();
      return;
    }
    node.style.transition = 'opacity 0.4s, transform 0.4s';
    node.style.opacity = '0';
    node.style.transform = 'translateY(-6px)';
    setTimeout(() => node.remove(), 450);
  }

  toast(text, kind = 'info', duration = 3200) {
    if (!text) return;
    const node = el(`<div class="toast ${kind}">${esc(text)}</div>`);
    if (duration !== 3200) {
      node.style.animation = 'toast-in 0.2s ease-out forwards';
      setTimeout(() => {
        node.style.transition = 'opacity 0.25s, transform 0.25s';
        node.style.opacity = '0';
        node.style.transform = 'translateY(-6px)';
      }, Math.max(400, duration - 260));
    }
    this.toastLayer.append(node);
    setTimeout(() => node.remove(), duration + 250);
  }

  floatMoney(x, y, amount, happy = true) {
    if (!amount) return;
    const node = el(`<div class="float-text ${amount < 0 ? 'negative' : ''}">${money(amount)}</div>`);
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.color = happy ? '' : '#ffb09c';
    this.floatLayer.append(node);
    setTimeout(() => node.remove(), 1300);
  }

  // ------------------------------------------------------------------
  // Windows & dialogs
  // ------------------------------------------------------------------
  openWindow({ title, sub = '', icon: iconHtml = '', cls = '', body = '', footer = '', onClose = null, pause = true, closeable = true }) {
    const scrim = el('<div class="scrim"></div>');
    const wrap = el(`
      <div class="window ${cls}" role="dialog" aria-modal="true">
        <div class="window-header">
          ${iconHtml}
          <span class="window-title">${esc(title)}</span>
          ${sub ? `<span class="window-sub">${esc(sub)}</span>` : ''}
          <span class="header-spacer"></span>
          ${closeable ? '<button class="x-btn" data-close aria-label="Close">×</button>' : ''}
        </div>
        <div class="window-body">${body}</div>
        ${footer ? `<div class="window-footer">${footer}</div>` : ''}
      </div>
    `);
    const entry = { scrim, wrap, onClose, pause };
    const z = 20 + this.modals.length * 2;
    scrim.style.zIndex = z;
    wrap.style.zIndex = z + 1;
    this.modalLayer.append(scrim, wrap);
    this.modals.push(entry);
    wrap.querySelectorAll('[data-close]').forEach((button) => {
      button.addEventListener('click', () => this.closeModal(entry));
    });
    if (closeable) {
      scrim.addEventListener('click', () => this.closeModal(entry));
    }
    this.syncPause();
    // Focus the first sensible control, but don't steal keyboard focus from Phaser.
    requestAnimationFrame(() => {
      const first = wrap.querySelector('button:not([data-close]), input, slider');
      first?.focus?.({ preventScroll: true });
    });
    entry.body = wrap.querySelector('.window-body');
    entry.close = () => this.closeModal(entry);
    return entry;
  }

  closeModal(entry = null) {
    const modal = entry || this.modals[this.modals.length - 1];
    if (!modal) return false;
    const index = this.modals.indexOf(modal);
    if (index >= 0) this.modals.splice(index, 1);
    modal.scrim?.remove();
    modal.wrap?.remove();
    try { modal.onClose?.(); } catch (err) { console.warn(err); }
    this.syncPause();
    return true;
  }

  closeModals() {
    while (this.modals.length) {
      const modal = this.modals.pop();
      modal.scrim?.remove();
      modal.wrap?.remove();
      try { modal.onClose?.(); } catch (err) { console.warn(err); }
    }
    this.syncPause();
  }

  closeTop() {
    if (this.dialogueOpen) {
      this.dialogueUI.requestClose();
      return true;
    }
    if (this.modals.length) return this.closeModal();
    return false;
  }

  handleEscape() {
    if (this.app.furnitureManager?.placement) {
      this.app.furnitureManager.cancelPlacement();
      return;
    }
    if (this.dialogueOpen) {
      this.dialogueUI.requestClose();
      return;
    }
    if (this.modals.length) {
      this.closeModal();
      return;
    }
    if (this.reportOpen) return;
    if (this.scene) this.openPause();
  }

  // ------------------------------------------------------------------
  // Pause menu
  // ------------------------------------------------------------------
  openPause() {
    if (!this.scene) return;
    const s = this.app.state;
    const served = s.daily.served;
    const revenue = s.daily.revenue + s.daily.tips;
    const next = this.scene.customerManager?.getActiveOrders?.().length || 0;
    const body = `
      <div class="pause-heading">The café, right now</div>
      <div class="pause-stats">
        <div class="mini-stat"><b>${served}</b><span>served</span></div>
        <div class="mini-stat"><b>${money(revenue)}</b><span>today</span></div>
        <div class="mini-stat"><b>${next}</b><span>waiting</span></div>
      </div>
      <p class="pause-note">${next > 0 ? 'A few guests are still hoping for a cup. The clock is paused while you decide.' : 'The room is quiet. Take a breath, barista.'}</p>
      <div class="pause-buttons">
        <button class="btn primary wide" data-resume>Resume the day <span class="key">Esc</span></button>
        <div class="btn-row">
          <button class="btn small" data-settings style="flex:1">Settings</button>
          <button class="btn small" data-regulars style="flex:1">Regulars</button>
          <button class="btn small" data-howto style="flex:1">How to play</button>
        </div>
        <button class="btn small wide" data-save>Save the game</button>
        <button class="btn small wide danger" data-quit>Save & return to title</button>
      </div>
    `;
    const modal = this.openWindow({
      title: 'Paused', sub: `Day ${s.day} · ${formatClock(s.time)}`, cls: 'pause-window', body,
      icon: icon(this.app, 'ui', 'clock', 'header-icon'),
    });
    modal.wrap.querySelector('[data-resume]').addEventListener('click', () => modal.close());
    modal.wrap.querySelector('[data-settings]').addEventListener('click', () => this.openSettings());
    modal.wrap.querySelector('[data-regulars]').addEventListener('click', () => this.openRegulars());
    modal.wrap.querySelector('[data-howto]').addEventListener('click', () => this.openHowTo());
    modal.wrap.querySelector('[data-save]').addEventListener('click', () => {
      this.app.save();
      this.toast('Saved. The café will remember.', 'success');
    });
    modal.wrap.querySelector('[data-quit]').addEventListener('click', () => {
      this.confirm({
        title: 'Return to the title screen?',
        copy: 'Your progress is saved first. The room will be waiting when you return.',
        confirmLabel: 'Save & quit',
        onConfirm: () => this.app.toMenu(),
      });
    });
  }

  openSettings() {
    const s = this.app.state.settings;
    const body = `
      <div class="settings-row">
        <div class="setting-label"><div class="setting-name">Cozy music</div><div class="setting-desc">A slow little jazz loop for the room.</div></div>
        <button class="switch" data-music aria-checked="${!!s.music}" aria-label="Toggle music"></button>
        <input class="volume-slider" data-music-vol type="range" min="0" max="100" value="${Math.round(s.musicVolume * 100)}" aria-label="Music volume" />
      </div>
      <div class="settings-row">
        <div class="setting-label"><div class="setting-name">Sound effects</div><div class="setting-desc">Grinders, cups, doorbells, and tiny bells.</div></div>
        <button class="switch" data-sfx aria-checked="${!!s.sfx}" aria-label="Toggle sound effects"></button>
        <input class="volume-slider" data-sfx-vol type="range" min="0" max="100" value="${Math.round(s.sfxVolume * 100)}" aria-label="Effects volume" />
      </div>
      <div class="settings-row">
        <div class="setting-label"><div class="setting-name">A note on saving</div><div class="setting-desc">The game autosaves when you serve a guest, buy something, or close up for the day.</div></div>
        <span class="owned-tag">AUTO</span>
      </div>
      <p class="pause-note" style="margin-top:12px">${this.touchCopy()
        ? 'Move with the joystick, tap the floor to walk, and use the <b>Interact</b> button (or tap a station) to use it.'
        : 'Control the café with <b>WASD</b> or the arrow keys. <b>E</b> interacts, <b>Esc</b> opens this menu, and clicking the floor walks you there.'}</p>
    `;
    const modal = this.openWindow({
      title: 'Settings', sub: 'make it yours', cls: 'pause-window', body,
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Done</button>',
      icon: icon(this.app, 'ui', 'star', 'header-icon'),
      onClose: () => this.app.saveSettings?.(),
    });
    const musicSwitch = modal.wrap.querySelector('[data-music]');
    const sfxSwitch = modal.wrap.querySelector('[data-sfx]');
    const musicVol = modal.wrap.querySelector('[data-music-vol]');
    const sfxVol = modal.wrap.querySelector('[data-sfx-vol]');
    const apply = () => {
      s.music = musicSwitch.getAttribute('aria-checked') === 'true';
      s.sfx = sfxSwitch.getAttribute('aria-checked') === 'true';
      s.musicVolume = Number(musicVol.value) / 100;
      s.sfxVolume = Number(sfxVol.value) / 100;
      this.app.audio.applySettings(s);
      this.app.persistSettings?.();
    };
    musicSwitch.addEventListener('click', () => {
      musicSwitch.setAttribute('aria-checked', musicSwitch.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      apply();
    });
    sfxSwitch.addEventListener('click', () => {
      sfxSwitch.setAttribute('aria-checked', sfxSwitch.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
      apply();
    });
    musicVol.addEventListener('input', apply);
    sfxVol.addEventListener('input', apply);
  }

  openCredits() {
    const body = `
      <div class="credits-body">
        <div class="credits-title">RUSH HOUR</div>
        <div class="credits-sub">a café after hours</div>
        <div class="credits-list">
          <div><b>Design & code</b><span>Rush Hour Studio</span></div>
          <div><b>Art</b><span>Procedural pixel art</span></div>
          <div><b>Music</b><span>Web Audio, live at closing time</span></div>
          <div><b>Engine</b><span>Phaser 3</span></div>
          <div><b>Type</b><span>Pixelify Sans, VT323</span></div>
          <div><b>Inspiration</b><span>Every corner café</span></div>
        </div>
        <p class="credits-note">Everything in this café is generated at runtime: the wood grain, the steam, the little cat by the window. No images were harmed. Made for anyone who has ever stayed for one more cup.</p>
        <p class="credits-note" style="opacity:0.7">© 2026 · Thank you for playing.</p>
      </div>
    `;
    this.openWindow({
      title: 'Credits', sub: 'with all our hearts', cls: 'pause-window', body,
      footer: '<span class="spacer"></span><button class="btn sage" data-close>Lovely</button>',
      icon: icon(this.app, 'ui', 'star', 'header-icon'),
    });
  }

  openRegulars() {
    const roster = this.app.story.getRoster();
    const rows = roster.map((c) => `
      <div class="story-row">
        <img src="${this.app.icons?.portraits?.[c.id] || ''}" alt="" />
        <div class="story-copy">
          <div class="story-name">${esc(c.name)} ${c.met ? '' : '<span class="story-mystery">— a familiar face?</span>'}</div>
          <div class="story-desc">${esc(c.role)}${c.met ? ` · ${esc(c.hint)}` : ` · ${esc(c.hint)}`}</div>
        </div>
        <div class="story-hearts">${'♥'.repeat(Math.min(5, Math.max(1, Math.ceil(c.points / 4))))}${'·'.repeat(Math.max(0, 5 - Math.ceil(c.points / 4)))}</div>
      </div>`).join('');
    this.openWindow({
      title: 'The Regulars', sub: `${roster.filter((r) => r.met).length} of ${roster.length} met`,
      cls: 'inventory-window', body: `<div class="story-list">${rows}</div>`,
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Back to the café</button>',
      icon: icon(this.app, 'ui', 'people', 'header-icon'),
    });
  }

  openHowTo() {
    const body = `
      <div class="arrange-help">${this.touchCopy()
        ? '<b>Joystick</b> move · <b>Interact</b> button to use stations · tap the floor to walk'
        : '<b>WASD</b> move · <b>E</b> interact · <b>Esc</b> pause · click the floor to walk'}</div>
      <div class="inventory-grid" style="grid-template-columns:1fr 1fr">
        <div class="inventory-item">${icon(this.app, 'ui', 'cup')}<div class="inv-copy"><div class="inv-name">1. Take an order</div><div class="inv-use">Walk up to a guest with a speech bubble and ${this.touchCopy() ? 'tap Interact or the guest' : 'press E'} to hear their order. The bubble shows the drink, any pastry, and special requests.</div></div></div>
        <div class="inventory-item">${icon(this.app, 'ui', 'tray')}<div class="inv-copy"><div class="inv-name">2. Make the drink</div><div class="inv-use">Use the espresso machine or syrup rack. Pick the recipe, add the right ingredients — plus any requested extras — then stop each timing needle in the green.</div></div></div>
        <div class="inventory-item">${icon(this.app, 'ui', 'dessert')}<div class="inv-copy"><div class="inv-name">3. Serve drink &amp; pastry</div><div class="inv-use">Carry the cup to the guest and ${this.touchCopy() ? 'tap Interact or the guest' : 'press E'}. Open the pastry case to pick up the pastry they asked for — it rides on your tray until you hand it over. An extra shot travels in its own little cup beside the drink and takes its own tray slot; every other extra (syrups, cream, milks) goes into the main cup.</div></div></div>
        <div class="inventory-item">${icon(this.app, 'ui', 'trash')}<div class="inv-copy"><div class="inv-name">4. Mind your tray</div><div class="inv-use">Tray space grows with the days: 2 slots on Day 1, then 3, 4, and 5 (the dual boiler adds one more). A full tray stops new drinks and pickups. Take mistakes or unwanted pastries to the bin in the café corner to free their slots — discarded items never count as served.</div></div></div>
        <div class="inventory-item">${icon(this.app, 'ui', 'people')}<div class="inv-copy"><div class="inv-name">5. Keep the case stocked</div><div class="inv-use">Order more pastries from the case or top up low stock. Sold-out pastries leave guests waiting.</div></div></div>
        <div class="inventory-item">${icon(this.app, 'ui', 'star')}<div class="inv-copy"><div class="inv-name">6. Keep the room warm</div><div class="inv-use">Restock, upgrade, and rearrange between guests. Special requests and quick service earn extra tips and reputation.</div></div></div>
      </div>
      <p class="pause-note">Guests wait, but they are patient in a cozy café. A full tray, a missing ingredient, or a forgotten order all change the kind of day you have. Each new day brings new recipes, pastries, rush hours, and regulars. Daytime runs on natural light; once evening settles in, switch the café lamps on at the brass switch on the front of the counter. At closing time (10 PM), switch them off at the counter to lock up. You can also close early at the front door — once the lamps are off.</p>
    `;
    this.openWindow({
      title: 'How to Play', sub: 'the barista basics', cls: 'inventory-window', body,
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Got it</button>',
      icon: icon(this.app, 'ui', 'book', 'header-icon'),
    });
  }

  openInventory() {
    if (!this.scene) return;
    const s = this.app.state;
    const total = INGREDIENT_ORDER.reduce((sum, id) => sum + (s.inventory[id] || 0), 0);
    const body = `
      <div class="inv-summary">
        <div class="inv-stat"><span>Total stock</span><b>${total}</b></div>
        <div class="inv-stat"><span>Recipes known</span><b>${s.unlockedRecipes.length} / ${RECIPE_ORDER.length}</b></div>
        <div class="inv-stat"><span>Pastries in case</span><b>${this.app.desserts?.totalStock?.() ?? 0}</b></div>
        <div class="inv-stat"><span>Drinks made</span><b>${s.stats.drinksMade}</b></div>
      </div>
      <div class="inventory-grid">
        ${INGREDIENT_ORDER.map((id) => {
          const qty = s.inventory[id] || 0;
          return `<div class="inventory-item">
            ${icon(this.app, 'ingredients', id)}
            <div class="inv-copy">
              <div class="inv-name">${esc(INGREDIENTS[id].name)}</div>
              <div class="inv-qty ${qty <= 3 ? 'low' : ''}">${qty}</div>
              <div class="inv-use">${qty <= 3 ? 'running low' : `~${Math.max(1, Math.floor(qty / 2))} drinks`}</div>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="inv-tip"><span class="bean-icon"></span> Ingredients are used when a drink is finished. Restock before the afternoon rush — and keep an eye on the pastry case on the counter.</div>
    `;
    const modal = this.openWindow({
      title: 'The Pantry', sub: 'what\'s on the shelves', cls: 'inventory-window', body,
      footer: '<span class="spacer"></span><button class="btn primary" data-restock>Restock</button><button class="btn" data-close>Close</button>',
      icon: icon(this.app, 'ui', 'book', 'header-icon'),
    });
    modal.wrap.querySelector('[data-restock]').addEventListener('click', () => {
      modal.close();
      this.openShop('restock');
    });
  }

  openRecipes() {
    const s = this.app.state;
    const cards = RECIPE_ORDER.map((id) => {
      const r = RECIPES[id];
      const unlocked = s.unlockedRecipes.includes(id);
      const ingredients = Object.entries(r.ingredients).map(([ing, qty]) => `
        <span class="require-chip">${icon(this.app, 'ingredients', ing)} ${qty}×${esc(INGREDIENTS[ing].short)}</span>`).join('');
      const lockNote = !unlocked && r.unlock
        ? `<div class="rb-meta" style="color:var(--danger)">Unlocks ${esc(r.unlock.note || `day ${r.unlock.day}`)}</div>` : '';
      return `<div class="recipe-book-card ${unlocked ? '' : 'locked'}">
        ${icon(this.app, 'drinks', id)}
        <div>
          <div class="rb-name">${esc(r.name)} <span style="float:right;color:var(--sage-dark)">${money(r.price)}</span></div>
          <div class="rb-meta">${unlocked ? esc(r.blurb) : 'A recipe still waiting to be discovered.'}</div>
          <div class="rb-ing">${ingredients}</div>
          ${lockNote}
        </div>
      </div>`;
    }).join('');
    this.openWindow({
      title: 'The Recipe Book', sub: `${s.unlockedRecipes.length} of ${RECIPE_ORDER.length} pages`,
      cls: 'inventory-window', body: `<div class="recipe-book-grid">${cards}</div>`,
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Back to the bar</button>',
      icon: icon(this.app, 'ui', 'cup', 'header-icon'),
    });
  }

  // ------------------------------------------------------------------
  // Furniture arranging
  // ------------------------------------------------------------------
  openArrange() {
    if (!this.scene) return;
    const s = this.app.state;
    const placed = s.furniture.map((item) => {
      const def = FURNITURE[item.itemId];
      if (!def) return '';
      return `<div class="restock-row">
        <img src="${this.app.icons?.furniture?.[item.itemId] || ''}" alt="" />
        <div class="restock-copy"><div class="restock-name">${esc(def.name)}</div><div class="restock-meta">In the café · seats ${def.seats?.length || 0}</div></div>
        <div class="buy-btns">
          <button class="btn tiny" data-move="${esc(item.uid)}">Move</button>
          <button class="btn tiny danger" data-store="${esc(item.uid)}">Store</button>
        </div>
      </div>`;
    }).join('');
    const storageKeys = Object.keys(s.storage).filter((id) => s.storage[id] > 0 && FURNITURE[id]);
    const storage = storageKeys.length
      ? storageKeys.map((id) => `<div class="storage-chip" data-place="${esc(id)}">
          <img src="${this.app.icons?.furniture?.[id] || ''}" alt="" />
          <span class="storage-name">${esc(FURNITURE[id].name)} ×${s.storage[id]}</span>
        </div>`).join('')
      : '<div class="storage-empty">Nothing in storage. New pieces you buy wait here.</div>';
    const body = `
      <div class="arrange-help"><b>Tip</b> ${this.touchCopy() ? 'Drag pieces (or tap to move them), then tap Place.' : 'Move pieces with the mouse.'} Rugs can sit under tables; everything else needs a little breathing room.</div>
      <div class="pause-heading">In the café</div>
      ${placed}
      <div class="pause-heading" style="margin-top:12px">Storage</div>
      <div class="storage-list">${storage}</div>
    `;
    const modal = this.openWindow({
      title: 'Arrange the Room', sub: 'make it feel like yours', cls: 'shop-window arrange-window', body,
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Done</button>',
      icon: icon(this.app, 'ui', 'arrange', 'header-icon'),
    });
    modal.wrap.querySelectorAll('[data-move]').forEach((node) => {
      node.addEventListener('click', () => this.app.furnitureManager.moveItem(node.dataset.move));
    });
    modal.wrap.querySelectorAll('[data-store]').forEach((node) => {
      node.addEventListener('click', () => {
        modal.close();
        this.app.furnitureManager.storeItem(node.dataset.store);
      });
    });
    modal.wrap.querySelectorAll('[data-place]').forEach((node) => {
      node.addEventListener('click', () => this.app.furnitureManager.placeFromStorage(node.dataset.place));
    });
  }

  showPlacementBar(def, { onPlace, onCancel, onStore }) {
    this.hidePlacementBar();
    this.placement = true;
    document.body.classList.add('placing');
    const bar = el(`
      <div class="place-bar">
        <div class="place-row">
          <div class="place-title"><img src="${this.app.icons?.furniture?.[def.id] || ''}" alt="" /> Placing ${esc(def.name)}</div>
          <div class="place-actions">
            ${onStore ? '<button class="btn tiny danger" data-store>Store</button>' : ''}
            <button class="btn tiny" data-cancel>Cancel</button>
            <button class="btn tiny primary" data-place>Place</button>
          </div>
        </div>
        <div class="place-help">${this.touchCopy()
          ? '<span><b>Drag</b> to position</span><span><b>Place</b> when ready</span><span>Mind the doorway</span>'
          : '<span><b>Click</b> to place</span><span><b>Esc</b> to cancel</span><span>Mind the doorway</span>'}</div>
        <div class="place-ghost-note" style="display:none"></div>
      </div>
    `);
    this.placeLayer.append(bar);
    this.placeBar = bar;
    this.placeNote = bar.querySelector('.place-ghost-note');
    bar.querySelector('[data-place]')?.addEventListener('click', onPlace);
    bar.querySelector('[data-cancel]')?.addEventListener('click', onCancel);
    bar.querySelector('[data-store]')?.addEventListener('click', onStore);
    this.syncPause();
    return bar;
  }

  updatePlacementNote(text, invalid = false) {
    if (!this.placeNote) return;
    this.placeNote.textContent = text;
    this.placeNote.style.display = 'block';
    this.placeNote.classList.toggle('invalid', invalid);
  }

  hidePlacementBar() {
    this.placeBar?.remove();
    this.placeBar = null;
    this.placeNote = null;
    this.placement = false;
    document.body.classList.remove('placing');
    this.syncPause();
  }

  // ------------------------------------------------------------------
  // Menu screen
  // ------------------------------------------------------------------
  showMenu() {
    this.hideHud();
    this.closeModals();
    const save = loadSave();
    const saveExists = !!save;
    this.menuLayer.innerHTML = `
      <div class="menu-screen">
        <div class="menu-save-note">${saveExists ? `<span class="bean"></span> Save found · Day ${save.day} · ${formatClock(save.time)}` : '<span class="bean"></span> A fresh pot is waiting'}</div>
        <div class="menu-brand">
          <div class="brand-kicker">Rush Hour Café</div>
          <h1 class="logo">RUSH <span class="logo-accent">HOUR</span><img class="logo-cup" src="${this.app.icons?.logo || ''}" alt="" /></h1>
          <div class="brand-tagline">a café <em>after hours</em> — coffee, regulars, and the quiet in between</div>
        </div>
        <div class="menu-options">
          <button class="menu-btn primary" data-new><span class="num">1</span><span class="label">New Game</span><span class="arrow">→</span></button>
          <button class="menu-btn" data-continue ${saveExists ? '' : 'disabled'}><span class="num">2</span><span class="label">Continue</span><span class="menu-note">${saveExists ? `Day ${save.day}` : 'no save yet'}</span><span class="arrow">→</span></button>
          <button class="menu-btn" data-settings><span class="num">3</span><span class="label">Settings</span><span class="arrow">→</span></button>
          <button class="menu-btn" data-credits><span class="num">4</span><span class="label">Credits</span><span class="arrow">→</span></button>
        </div>
        <div class="menu-footer">
          <span class="desktop-only">WASD to move</span><span class="dot desktop-only"></span><span class="desktop-only">E to interact</span><span class="dot desktop-only"></span><span class="desktop-only">Esc for the menu</span>
          <span class="touch-only">Joystick to move</span><span class="dot touch-only"></span><span class="touch-only">Tap to interact</span>
        </div>
        <div class="menu-version">v1.0 · ${new Date().getFullYear()}</div>
      </div>
    `;
    const q = (sel) => this.menuLayer.querySelector(sel);
    q('[data-new]').addEventListener('click', () => {
      if (hasSave()) {
        this.confirm({
          title: 'Start a new pot?',
          copy: `A saved café already exists (Day ${save?.day || 1}). Starting over will erase that save.`,
          confirmLabel: 'Start fresh',
          cancelLabel: 'Keep my save',
          danger: true,
          onConfirm: () => this.app.newGame(),
        });
      } else {
        this.app.newGame();
      }
    });
    q('[data-continue]').addEventListener('click', () => this.app.continueGame());
    q('[data-settings]').addEventListener('click', () => this.openSettings());
    q('[data-credits]').addEventListener('click', () => this.openCredits());
    this.menuLayer.style.display = 'block';
    this.app.touch?.refresh?.();
  }

  hideMenu() {
    this.menuLayer.innerHTML = '';
    this.menuLayer.style.display = 'none';
    this.app.touch?.refresh?.();
  }

  onMenuKey(event) {
    if (!this.menuLayer || this.menuLayer.style.display === 'none') return;
    if (this.modals.length) return;
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === '1') this.menuLayer.querySelector('[data-new]')?.click();
    else if (event.key === '2') this.menuLayer.querySelector('[data-continue]')?.click();
    else if (event.key === '3') this.menuLayer.querySelector('[data-settings]')?.click();
    else if (event.key === '4') this.menuLayer.querySelector('[data-credits]')?.click();
  }

  // ------------------------------------------------------------------
  // Delegates
  // ------------------------------------------------------------------
  confirm(opts) {
    const body = `
      <div class="confirm-body">
        <div class="confirm-icon">${opts.icon || '☕'}</div>
        <h3 class="confirm-title">${esc(opts.title || 'Are you sure?')}</h3>
        <p class="confirm-copy">${esc(opts.copy || '')}</p>
        <div class="confirm-actions">
          <button class="btn" data-no>${esc(opts.cancelLabel || 'Never mind')}</button>
          <button class="btn ${opts.danger ? 'danger' : 'primary'}" data-yes>${esc(opts.confirmLabel || 'Yes')}</button>
        </div>
      </div>`;
    const modal = this.openWindow({
      title: opts.header || 'Just checking',
      cls: 'confirm-window',
      body,
      footer: '',
      icon: '',
      closeable: true,
      onClose: () => opts.onCancel?.(),
    });
    modal.wrap.querySelector('[data-no]').addEventListener('click', () => {
      modal.close();
    });
    modal.wrap.querySelector('[data-yes]').addEventListener('click', () => {
      modal.close();
      opts.onConfirm?.();
    });
  }

  openDialogue(opts) {
    this.dialogueUI.show(opts);
  }

  openCoffee(recipeId = null) {
    this.coffeeUI.openStation(recipeId);
  }

  openDessert() {
    this.dessertUI.openCase();
  }

  openShop(tab = 'restock') {
    this.shopUI.openShop(tab);
  }

  showReport(data, onNext) {
    this.reportUI.show(data, onNext);
  }

  openReportsNote() {
    this.openWindow({
      title: 'Daily Notes', sub: 'a page from the ledger', cls: 'inventory-window',
      body: this.scene?.getDayNotes?.() || '<p class="pause-note">The ledger is blank today.</p>',
      footer: '<span class="spacer"></span><button class="btn primary" data-close>Close</button>',
      icon: icon(this.app, 'ui', 'book', 'header-icon'),
    });
  }
}
