import { RECIPES, RECIPE_ORDER, INGREDIENTS, INGREDIENT_ORDER, STEPS, ADDONS, DESSERTS, isTimingStep } from '../data/recipes.js';
import { esc, icon, money } from './helpers.js';

const QUALITY_WORDS = {
  95: ['PERFECT', 'A beautiful thing. The shot, the milk, all of it.'],
  82: ['LOVELY', 'That is a cup worth coming back for.'],
  65: ['GOOD', 'A solid cup. A little room to grow.'],
  45: ['ROOKIE', 'It will wake someone up. Probably.'],
  0: ['ROUGH', 'The guest will be kind about it. Probably.'],
};

function qualityWord(q) {
  for (const key of Object.keys(QUALITY_WORDS).map(Number).sort((a, b) => b - a)) {
    if (q >= key) return QUALITY_WORDS[key];
  }
  return QUALITY_WORDS[0];
}

export class CoffeeUI {
  constructor(ui) {
    this.ui = ui;
    this.app = ui.app;
    this.open = false;
    this.modal = null;
    this.bodyEl = null;
    this.recipeId = null;
    this.selected = {};
    this.phase = 'prep';
    this.steps = [];
    this.stepIndex = 0;
    this.timings = [];
    this.needle = 0;
    this.needleDir = 1;
    this.raf = 0;
    this.lastTs = 0;
    this.center = 0.5;
    this.tolerance = 0.1;
    this.feedback = '';
    this.result = null;
    this.pendingNext = null;
    this.requestOrderId = null;
    this._key = (event) => this.onKey(event);
  }

  get recipe() {
    return RECIPES[this.recipeId] || null;
  }

  activeOrders() {
    return this.ui.scene?.customerManager?.getActiveOrders?.() || [];
  }

  // The order this brew is trying to fulfil. Keeps the same guest pinned while
  // the modal is open, and falls back to any waiting guest for this recipe.
  matchingOrder() {
    const orders = this.activeOrders().filter((o) => o.drinkId === this.recipeId && !o.drinkServed);
    if (!orders.length) return null;
    const pinned = orders.find((o) => o.orderId === this.requestOrderId);
    if (pinned) return pinned;
    // Prefer the most urgent guest, then one whose request we can actually fill.
    orders.sort((a, b) => a.patience - b.patience);
    return orders[0];
  }

  requestAddons() {
    const o = this.matchingOrder();
    return o?.addons ? [...o.addons] : [];
  }

  pinRequest(preferRecipe = false) {
    const orders = this.activeOrders().filter((o) => o.drinkId === this.recipeId && !o.drinkServed);
    if (!orders.length) {
      this.requestOrderId = null;
      return;
    }
    orders.sort((a, b) => a.patience - b.patience);
    const current = orders.find((o) => o.orderId === this.requestOrderId);
    if (current && !preferRecipe) return;
    this.requestOrderId = orders[0].orderId;
  }

  openStation(recipeId = null) {
    if (this.open) this.close();
    this.open = true;
    this.recipeId = recipeId && this.app.state.unlockedRecipes.includes(recipeId) ? recipeId : null;
    this.selected = {};
    this.phase = 'prep';
    this.result = null;
    this.feedback = '';
    this.steps = [];
    this.stepIndex = 0;
    this.timings = [];
    this.requestOrderId = null;
    if (!this.recipeId) {
      // If someone is waiting, open on their drink; otherwise the first recipe.
      const waiting = this.activeOrders().filter((o) => !o.drinkServed)
        .sort((a, b) => a.patience - b.patience)[0];
      const first = RECIPE_ORDER.find((id) => this.app.state.unlockedRecipes.includes(id));
      this.recipeId = waiting?.drinkId || first || null;
    }
    this.pinRequest(true);
    this.modal = this.ui.openWindow({
      title: 'The Espresso Bar',
      sub: 'pick a drink, then build it',
      cls: 'coffee-window',
      body: '<div class="coffee-head-strip"></div><div class="coffee-body"></div>',
      icon: icon(this.app, 'ui', 'cup', 'header-icon'),
      closeable: true,
      onClose: () => this.cleanup(),
    });
    this.bodyEl = this.modal.body;
    this.modal.wrap.querySelector('.window-header .window-sub').textContent = 'pick a drink, then build it';
    this.render();
    window.addEventListener('keydown', this._key);
    this.app.audio.play('open', 0.7);
  }

  cleanup() {
    this.open = false;
    cancelAnimationFrame(this.raf);
    if (this.pendingNext) clearTimeout(this.pendingNext);
    this.pendingNext = null;
    window.removeEventListener('keydown', this._key);
    this.modal = null;
    this.bodyEl = null;
    this.ui.syncPause();
  }

  close() {
    if (!this.open) return;
    this.ui.closeModal(this.modal);
  }

  onKey(event) {
    if (!this.open) return;
    if (event.code === 'Space') {
      event.preventDefault();
      if (this.phase === 'steps') this.stopTiming();
    }
  }

  // ------------------------------------------------------------------
  // Rendering
  // ------------------------------------------------------------------
  render() {
    if (!this.bodyEl || !this.open) return;
    const s = this.app.state;
    const r = this.recipe;
    if (!r) {
      this.bodyEl.innerHTML = '<div class="recipe-detail"><div class="result-title">No recipes yet</div><p class="recipe-blurb">Unlock a recipe to start brewing.</p></div>';
      return;
    }
    const orders = this.activeOrders();
    const matching = this.matchingOrder();
    const reqAddons = matching?.addons || [];
    const reqLabels = reqAddons.map((a) => ADDONS[a]?.label || a);
    const head = `
      <div class="coffee-head-strip">
        ${matching
          ? `<div class="coffee-order-tag ${reqAddons.length ? 'special' : ''}">${icon(this.app, 'drinks', matching.drinkId)}<span><span class="tag-label">${reqAddons.length ? 'special request' : 'waiting'}</span><br><b>${esc(matching.customerName.split(' ')[0])}</b>${reqAddons.length ? ` <i>＋ ${esc(reqLabels.join(' + '))}</i>` : ''}</span></div>`
          : '<div class="coffee-order-tag"><span class="tag-label">free pour</span> <b>no order selected</b></div>'}
        ${matching?.dessertId ? `<div class="coffee-order-tag side">${icon(this.app, 'desserts', matching.dessertId)}<span><span class="tag-label">also waiting</span><br><b>${esc(DESSERTS[matching.dessertId]?.name || matching.dessertId)}</b></span></div>` : ''}
        <span class="coffee-head-hint">Tray ${(s.tray || []).length} / ${this.app.coffee.trayLimit()}${this.app.coffee.trayCount() >= this.app.coffee.trayLimit() ? ' · FULL' : ''} · ${this.app.layout?.isTouchLike ? 'tap × to step away' : 'Esc to step away'}</span>
      </div>
    `;
    const rail = `
      <div class="recipe-rail">
        <div class="rail-title"><span>Recipes</span><span>${s.unlockedRecipes.length}/${RECIPE_ORDER.length}</span></div>
        <div class="recipe-list">
          ${RECIPE_ORDER.map((id) => {
            const recipe = RECIPES[id];
            const unlocked = s.unlockedRecipes.includes(id);
            const ordered = orders.some((o) => o.drinkId === id && !o.drinkServed);
            return `<button class="recipe-item ${id === this.recipeId ? 'selected' : ''} ${unlocked ? '' : 'locked'}" data-recipe="${id}" ${unlocked ? '' : 'disabled'}>
              ${icon(this.app, 'drinks', id)}
              <span class="recipe-copy">
                <span class="recipe-name">${esc(recipe.name)}</span>
                ${unlocked
                  ? `<span class="recipe-meta"><span class="recipe-price">${money(recipe.price)}</span> · diff ${recipe.difficulty}/3</span>`
                  : `<span class="recipe-lock">${esc(recipe.unlock?.note || 'locked')}</span>`}
              </span>
              ${ordered ? '<span class="order-dot" title="Someone ordered this"></span>' : ''}
            </button>`;
          }).join('')}
        </div>
      </div>
    `;

    const station = this.phase === 'result' ? this.renderResult() : this.renderStation();
    const ingredients = this.renderIngredients();
    this.bodyEl.innerHTML = `${head}<div class="coffee-body">${rail}${station}${ingredients}</div>`;
    this.wire();
    requestAnimationFrame(() => {
      this.bodyEl?.querySelector('.recipe-item.selected')?.scrollIntoView?.({ block: 'nearest' });
    });
  }

  renderIngredients() {
    const s = this.app.state;
    const r = this.recipe;
    const reqAddons = this.requestAddons();
    const selectedTotal = INGREDIENT_ORDER.reduce((sum, id) => sum + (this.selected[id] || 0), 0);
    const extraLines = [];
    for (const id of INGREDIENT_ORDER) {
      const over = Math.max(0, (this.selected[id] || 0) - (r?.ingredients[id] || 0));
      if (!over) continue;
      const wanted = reqAddons.includes(id);
      const label = ADDONS[id]?.short || INGREDIENTS[id].short;
      if (wanted) {
        const note = id === 'beans'
          ? `${over} extra shot${over > 1 ? 's' : ''} in ${over > 1 ? 'their own cups' : 'its own cup'} (+${over} tray slot${over > 1 ? 's' : ''}) — special request met`
          : `${label} — special request met`;
        extraLines.push(`<div class="ing-extra good">✓ ${esc(note)}</div>`);
      } else if (id === 'beans') {
        extraLines.push(`<div class="ing-extra bad">＋ ${over} extra shot${over > 1 ? 's' : ''} in a separate cup (+${over} slot${over > 1 ? 's' : ''}) — not requested (quality penalty)</div>`);
      } else if (ADDONS[id]) {
        extraLines.push(`<div class="ing-extra bad">＋ ${esc(label)} — not requested (quality penalty)</div>`);
      } else {
        extraLines.push(`<div class="ing-extra bad">＋ ${over} extra ${esc(INGREDIENTS[id].short)} — quality penalty</div>`);
      }
    }
    return `
      <div class="ingredients-col">
        <div class="ingredients-title"><span>Ingredients</span><span>${selectedTotal} in cup</span></div>
        <div class="ingredient-grid">
          ${INGREDIENT_ORDER.map((id) => {
            const owned = s.inventory[id] || 0;
            const chosen = this.selected[id] || 0;
            const required = r?.ingredients[id] || 0;
            const wrong = chosen > required && !reqAddons.includes(id);
            const wanted = reqAddons.includes(id);
            const met = wanted && chosen > required;
            return `<button class="ingredient-btn ${chosen ? 'selected' : ''} ${wrong ? 'wrong' : ''} ${wanted ? 'requested' : ''} ${met ? 'met' : ''}" data-ing="${id}" ${owned <= chosen || this.phase !== 'prep' ? 'disabled' : ''} title="${esc(INGREDIENTS[id].name)} · ${owned} in stock${wanted ? ' · special request' : ''}">
              ${chosen ? `<span class="ing-count">${chosen}</span>` : ''}
              ${icon(this.app, 'ingredients', id)}
              <span class="ing-copy">
                <span class="ing-name">${esc(INGREDIENTS[id].short)}${required ? ` <i>×${required}</i>` : ''}</span>
                <span class="ing-owned">${owned} in stock${wanted ? (met ? ' · ✓' : ' · ＋') : ''}</span>
              </span>
            </button>`;
          }).join('')}
        </div>
        <div class="ingredient-summary">
          ${r ? Object.entries(r.ingredients).map(([id, qty]) => {
            const chosen = this.selected[id] || 0;
            const ok = chosen >= qty;
            return `<div style="color:${ok ? 'var(--sage-dark)' : 'var(--danger)'}">${ok ? '✓' : '·'} ${qty}× ${esc(INGREDIENTS[id].short)} ${chosen >= qty ? '' : `(${chosen}/${qty})`}</div>`;
          }).join('') : ''}
          ${extraLines.join('')}
        </div>
        <button class="btn tiny ingredient-clear" data-clear ${selectedTotal ? '' : 'disabled'}>Clear cup</button>
      </div>
    `;
  }

  renderStation() {
    const r = this.recipe;
    const can = this.app.coffee.canMake(this.recipeId);
    const needed = this.app.coffee.neededSlots(this.recipeId, this.selected);
    const fits = this.app.coffee.canFit(needed);
    const reqAddons = this.requestAddons();
    const reqLabels = reqAddons.map((a) => ADDONS[a]?.short || a);
    const beanReq = reqAddons.includes('beans');
    const otherReq = reqAddons.filter((a) => a !== 'beans');
    const reqNote = beanReq
      ? `<div class="special-request-note" style="background:rgba(214,154,98,0.18);border-color:rgba(110,68,40,0.4);color:#5c3b24"><b>Extra shot:</b> add one more coffee bean than the recipe. It is poured into a <b>separate little cup</b> beside the drink and takes its own tray slot.${otherReq.length ? ` Keep ${esc(otherReq.map((a) => ADDONS[a]?.short || a).join(' + '))} in the main cup.` : ''}</div>`
      : otherReq.length
        ? `<div class="special-request-note"><b>Special request:</b> add ${otherReq.map((a) => `<span class="req-chip">${esc(ADDONS[a]?.short || a)}</span>`).join(' + ')} to the cup on top of the recipe — it stays in the main drink.</div>`
        : '';
    if (this.phase === 'prep') {
      return `
        <div class="station-col">
          <div class="station-top">
            <div class="cup-scene">
              ${icon(this.app, 'drinks', this.recipeId, 'cup')}
              <div class="steam"><span></span><span></span><span></span></div>
            </div>
            <div class="station-instructions">
              <div class="station-step-kicker">On the menu</div>
              <div class="station-step-title">${esc(r.name)}</div>
              <div class="station-step-desc">${esc(r.blurb)}</div>
              ${reqNote}
              ${can.ok ? '' : `<div class="station-warning">${esc(can.reason)} — restock at the market or free up your tray.</div>`}
              ${can.ok && !fits ? `<div class="station-warning">This cup needs <b>${needed} tray slots</b> (drink${needed > 1 ? ' + separate extra-shot cup' : ''}) but only <b>${this.app.coffee.trayFree()}</b> ${this.app.coffee.trayFree() === 1 ? 'is' : 'are'} free on your tray (${this.app.coffee.trayCount()}/${this.app.coffee.trayLimit()}). Serve a guest or use the bin first.</div>` : ''}
              <div class="recipe-facts" style="justify-content:flex-start;margin-top:7px">
                <span class="recipe-fact"><b>${money(r.price)}</b></span>
                <span class="recipe-fact"><b>${r.steps.length}</b> steps</span>
                <span class="recipe-fact"><b>${Object.values(r.ingredients).reduce((a, b) => a + b, 0)}</b> ingredients</span>
              </div>
            </div>
          </div>
          <div class="timing-wrap">
            <div class="step-pips">
              ${r.steps.map((step, i) => `<span class="step-pip ${i === 0 ? 'active' : ''}">${esc(STEPS[step].short)}</span>`).join('')}
            </div>
            <div class="timing-hint" style="margin-top:10px">Add the ingredients${reqAddons.length ? ` <b>plus the requested ${esc(reqLabels.join(' + '))}</b>` : ''}, then <b>START</b> — the timing steps come next.</div>
          </div>
          <div class="station-actions">
            <button class="btn primary" data-start ${this.canStart() ? '' : 'disabled'}>Start brewing</button>
            <button class="btn small" data-close>Not now</button>
          </div>
        </div>`;
    }
    if (this.phase === 'steps') {
      const stepId = r.steps[this.stepIndex];
      const step = STEPS[stepId];
      const timing = step?.timing;
      const pctLeft = Math.round(this.center * 100);
      const tol = Math.round(this.tolerance * 100);
      return `
        <div class="station-col">
          <div class="station-top">
            <div class="cup-scene">
              ${icon(this.app, 'drinks', this.recipeId, 'cup')}
              <div class="steam"><span></span><span></span><span></span></div>
            </div>
            <div class="station-instructions">
              <div class="station-step-kicker">Step ${this.stepIndex + 1} of ${r.steps.length}</div>
              <div class="station-step-title">${esc(step?.label || 'Finish')}</div>
              <div class="station-step-desc">${esc(step?.desc || '')}</div>
              <div class="step-pips">
                ${r.steps.map((id, i) => `<span class="step-pip ${i < this.stepIndex ? 'done' : i === this.stepIndex ? 'active' : ''}">${i < this.stepIndex ? '✓' : ''} ${esc(STEPS[id].short)}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="timing-wrap">
            ${timing ? `
              <div class="timing-bar" data-timing>
                <div class="track-lines"></div>
                <div class="zone" style="left:${pctLeft - tol}%;width:${tol * 2}%"><div class="perfect"></div></div>
                <div class="needle" id="coffee-needle" style="left:${this.needle * 100}%"></div>
              </div>
              <div class="timing-labels"><span>slow</span><span>just right</span><span>too fast</span></div>
              <div class="timing-hint">${this.feedback ? `<b>${esc(this.feedback)}</b>` : 'Click, tap, or press <b>SPACE</b> in the green band.'}</div>
            ` : `
              <div class="timing-hint" style="margin:12px 0"><b>${esc(step?.action || 'READY')}</b> — ${this.app.layout?.isTouchLike ? 'tap' : 'click'} when you\'re ready.</div>
            `}
          </div>
          <div class="station-actions">
            ${timing
              ? '<button class="btn primary" data-stop>Stop the needle</button>'
              : `<button class="btn primary" data-prep>${esc(step?.action || 'Continue')}</button>`}
            <button class="btn small danger" data-abandon>Abandon</button>
          </div>
        </div>`;
    }
    return '';
  }

  renderResult() {
    const r = this.recipe;
    const result = this.result || { quality: 0 };
    const [stamp, copy] = qualityWord(result.quality);
    const stars = Math.max(1, Math.min(5, Math.round(result.quality / 20)));
    const cls = result.quality >= 82 ? '' : result.quality >= 60 ? 'meh' : 'bad';
    const met = result.requestMet || [];
    const missed = result.requestMissed || [];
    const hadRequest = met.length + missed.length > 0;
    const addonLine = (result.drink?.addons || []).length
      ? `<div class="result-detail" style="margin-top:3px">In the cup: <b>${esc((result.drink.addons || []).map((a) => ADDONS[a]?.short || a).join(' + '))}</b></div>`
      : '';
    const shotCount = (result.extraShots || []).length;
    const shotLine = shotCount
      ? `<div class="result-detail shot-line" style="margin-top:3px"><b>${shotCount > 1 ? `${shotCount} extra-shot cups` : '1 extra-shot cup'}</b> on the side — serve it alongside the drink${shotCount > 1 ? 's' : ''}.</div>`
      : '';
    const requestLine = hadRequest
      ? `<div class="result-request ${missed.length ? 'bad' : 'good'}">${missed.length ? `Special request not met — ${esc(missed.map((a) => ADDONS[a]?.short || a).join(' + '))} still needed` : `Special request met: ${esc(met.map((a) => ADDONS[a]?.short || a).join(' + '))} ✓`}</div>`
      : '';
    return `
      <div class="station-col">
        <div class="station-done">
          <div class="result-stamp ${cls}">${stamp}</div>
          <div class="result-title">${esc(r.name)}</div>
          <div class="result-quality">${Array.from({ length: 5 }, (_, i) => `<span class="star ${i < stars ? '' : 'dim'}">★</span>`).join('')}</div>
          <div class="result-detail">${esc(copy)}</div>
          <div class="result-detail" style="margin-top:3px">Quality <b>${result.quality}%</b> · on your tray now${result.slotsUsed ? ` · ${result.slotsUsed} slot${result.slotsUsed > 1 ? 's' : ''} used` : ''}</div>
          ${addonLine}
          ${shotLine}
          ${requestLine}
        </div>
        <div class="station-actions" style="margin-top:auto">
          <button class="btn primary" data-take>Take it to a guest</button>
          <button class="btn small" data-another>Make another</button>
        </div>
      </div>`;
  }

  canStart() {
    const r = this.recipe;
    if (!r) return false;
    const can = this.app.coffee.canMake(this.recipeId);
    if (!can.ok) return false;
    if (!this.app.coffee.canFit(this.app.coffee.neededSlots(this.recipeId, this.selected))) return false;
    for (const [id, qty] of Object.entries(r.ingredients)) {
      if ((this.selected[id] || 0) < qty) return false;
    }
    return true;
  }

  // ------------------------------------------------------------------
  // Wiring
  // ------------------------------------------------------------------
  wire() {
    const q = (sel) => this.bodyEl.querySelector(sel);
    this.bodyEl.querySelectorAll('[data-recipe]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.recipe;
        if (!this.app.state.unlockedRecipes.includes(id)) return;
        this.recipeId = id;
        this.selected = {};
        this.phase = 'prep';
        this.result = null;
        this.feedback = '';
        this.requestOrderId = null;
        this.pinRequest(true);
        this.app.audio.play('page', 0.5);
        this.render();
      });
    });
    this.bodyEl.querySelectorAll('[data-ing]').forEach((button) => {
      button.addEventListener('click', () => {
        const id = button.dataset.ing;
        if (this.phase !== 'prep') return;
        const owned = this.app.state.inventory[id] || 0;
        if ((this.selected[id] || 0) >= owned) return;
        this.selected[id] = (this.selected[id] || 0) + 1;
        this.app.audio.play('stir', 0.3);
        this.render();
      });
    });
    q('[data-clear]')?.addEventListener('click', () => {
      this.selected = {};
      this.render();
    });
    q('[data-start]')?.addEventListener('click', () => this.startBrewing());
    q('[data-close]')?.addEventListener('click', () => this.close());
    q('[data-timing]')?.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.stopTiming();
    });
    q('[data-stop]')?.addEventListener('click', () => this.stopTiming());
    q('[data-prep]')?.addEventListener('click', () => this.completePrepStep());
    q('[data-abandon]')?.addEventListener('click', () => {
      this.ui.confirm({
        title: 'Abandon this drink?',
        copy: 'The ingredients you selected will not be used up, but the cup is lost.',
        confirmLabel: 'Abandon',
        danger: true,
        onConfirm: () => {
          this.phase = 'prep';
          this.selected = {};
          this.render();
        },
      });
    });
    q('[data-take]')?.addEventListener('click', () => this.close());
    q('[data-another]')?.addEventListener('click', () => {
      this.selected = {};
      this.phase = 'prep';
      this.result = null;
      this.feedback = '';
      this.requestOrderId = null;
      this.pinRequest(true);
      this.render();
    });
  }

  // ------------------------------------------------------------------
  // Brewing flow
  // ------------------------------------------------------------------
  startBrewing() {
    if (!this.canStart()) {
      this.app.audio.play('error', 0.4);
      const can = this.app.coffee.canMake(this.recipeId);
      if (can.ok && !this.app.coffee.canFit(this.app.coffee.neededSlots(this.recipeId, this.selected))) {
        const needed = this.app.coffee.neededSlots(this.recipeId, this.selected);
        this.ui.toast(`This needs ${needed} tray slots but only ${this.app.coffee.trayFree()} ${this.app.coffee.trayFree() === 1 ? 'is' : 'are'} free (${this.app.coffee.trayCount()}/${this.app.coffee.trayLimit()}). Serve a guest or use the bin first.`, 'warn', 3800);
      } else {
        this.ui.toast(can.reason || 'Check the ingredients and any special request.', 'warn');
      }
      return;
    }
    this.phase = 'steps';
    this.steps = [...this.recipe.steps];
    this.stepIndex = 0;
    this.timings = [];
    this.feedback = '';
    this.app.audio.play('open', 0.5);
    this.beginStep();
  }

  beginStep() {
    if (!this.open) return;
    const stepId = this.steps[this.stepIndex];
    if (!stepId) {
      this.finishBrew();
      return;
    }
    this.feedback = '';
    if (isTimingStep(stepId)) {
      this.startTiming(stepId);
    } else {
      this.render();
    }
  }

  completePrepStep() {
    const stepId = this.steps[this.stepIndex];
    const step = STEPS[stepId];
    if (!step) return;
    this.app.audio.play(step.sfx || 'click', 0.7);
    this.feedback = '';
    this.stepIndex += 1;
    this.pendingNext = setTimeout(() => {
      this.pendingNext = null;
      this.beginStep();
    }, 320);
    this.render();
  }

  startTiming(stepId) {
    this.center = 0.34 + Math.random() * 0.32;
    let tolerance = 0.105;
    if (this.app.state.upgrades.grinder) tolerance += 0.025;
    if (this.app.state.upgrades.boiler) tolerance += 0.035;
    this.tolerance = Math.min(0.2, tolerance);
    this.needle = 0;
    this.needleDir = 1;
    this.lastTs = 0;
    this.timingActive = true;
    this.stopRequested = false;
    this.render();
    const needle = this.bodyEl.querySelector('#coffee-needle');
    const animate = (ts) => {
      if (!this.open || !this.timingActive) return;
      if (!this.lastTs) this.lastTs = ts;
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      const speed = this.recipe?.difficulty >= 3 ? 0.82 : 0.68;
      this.needle += this.needleDir * dt * speed;
      if (this.needle >= 1) { this.needle = 1; this.needleDir = -1; }
      if (this.needle <= 0) { this.needle = 0; this.needleDir = 1; }
      const img = this.bodyEl?.querySelector('#coffee-needle');
      if (img) img.style.left = `${this.needle * 100}%`;
      this.raf = requestAnimationFrame(animate);
    };
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(animate);
    this.app.audio.play(STEPS[stepId].sfx || 'click', 0.55);
  }

  stopTiming() {
    if (!this.timingActive || this.phase !== 'steps') return;
    this.timingActive = false;
    cancelAnimationFrame(this.raf);
    const distance = Math.abs(this.needle - this.center);
    const accuracy = Math.max(0, 1 - distance / (this.tolerance * 1.75));
    this.timings.push(accuracy);
    const step = STEPS[this.steps[this.stepIndex]];
    if (accuracy > 0.85) {
      this.feedback = `${step.qualityWord} — perfect.`;
      this.app.audio.play('success', 0.35);
    } else if (accuracy > 0.5) {
      this.feedback = `${step.qualityWord} — nice and steady.`;
      this.app.audio.play('click', 0.5);
    } else {
      this.feedback = `${step.qualityWord} — a little off, but it'll do.`;
      this.app.audio.play('error', 0.35);
    }
    const bar = this.bodyEl?.querySelector('.timing-bar');
    if (bar) bar.style.opacity = '0.55';
    const hint = this.bodyEl?.querySelector('.timing-hint');
    if (hint) hint.innerHTML = `<b>${esc(this.feedback)}</b>`;
    const stop = this.bodyEl?.querySelector('[data-stop]');
    if (stop) stop.disabled = true;
    this.stepIndex += 1;
    this.pendingNext = setTimeout(() => {
      this.pendingNext = null;
      this.feedback = '';
      this.beginStep();
    }, 800);
  }

  finishBrew() {
    const order = this.matchingOrder();
    const result = this.app.coffee.finish(this.recipeId, this.selected, this.timings, {
      requestedAddons: order?.addons || [],
    });
    if (!result.ok) {
      this.ui.toast(result.reason || 'That didn\'t work.', 'error');
      this.phase = 'prep';
      this.selected = {};
      this.render();
      return;
    }
    this.result = result;
    this.phase = 'result';
    this.app.audio.play(result.quality >= 82 ? 'success' : 'order', 0.7);
    this.app.scene?.tutorialStep?.('madeCoffee');
    this.render();
    this.ui.refreshHud();
  }
}
