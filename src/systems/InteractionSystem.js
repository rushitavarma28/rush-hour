export class InteractionSystem {
  constructor(scene) {
    this.scene = scene;
    this.app = scene.app;
    this.statics = [];
    this.current = null;
    this.lastCurrentId = null;
    this.pendingTap = null;
    this.scene.input.on('pointerdown', (pointer) => this.onPointerDown(pointer));
    this.scene.input.on('pointerup', (pointer) => this.onPointerUp(pointer));
    this.scene.input.on('pointerupoutside', (pointer) => this.onPointerUp(pointer, true));
  }

  add(entry) {
    if (!entry || !entry.id) return;
    this.statics.push(entry);
  }

  setStatics(entries) {
    this.statics = entries.filter(Boolean);
  }

  all() {
    const dynamic = this.scene.customerManager?.getInteractables?.() || [];
    return [...this.statics, ...dynamic];
  }

  rangeFor(item, px, py) {
    if (item.rangeFor) return item.rangeFor(px, py);
    return item.range || 60;
  }

  // The interaction nearest to the player, used for the [E] prompt.
  nearest(px, py) {
    let best = null;
    let bestScore = Infinity;
    let priority = null;
    let priorityDist = Infinity;
    const behindCounter = this.scene.isBehindCounter?.(px, py);
    for (const item of this.all()) {
      if (item.available && !item.available(px, py)) continue;
      const dx = item.x - px;
      const dy = item.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist > this.rangeFor(item, px, py)) continue;
      // A guest waiting directly across the counter from the player is the
      // reason to be standing there, so prefer their order over the nearby
      // till/syrup prompts — unless a fixture is right underfoot.
      if (behindCounter && item.kind === 'customer' && item.ordering && Math.abs(dx) <= 20) {
        if (dist < priorityDist) {
          priorityDist = dist;
          priority = item;
        }
        continue;
      }
      if (dist < bestScore) {
        bestScore = dist;
        best = item;
      }
    }
    if (priority && (!best || bestScore > 24)) return priority;
    return best;
  }

  update() {
    const player = this.scene.player?.sprite;
    if (!player) return;
    const next = this.scene.isUiOpen || this.scene.worldPaused
      ? null
      : this.nearest(player.x, player.y);
    if (next && this.current && next.id === this.current.id) {
      // Refresh the cached entry (labels change as the customer's state does)
      // without re-triggering sounds and DOM writes every single frame.
      this.current = next;
      if (next.label !== this._label) {
        this._label = next.label;
        this.app.ui?.setPrompt(next.label);
      }
      return;
    }
    if (this.current?.kind === 'customer') this.current.customer.setHighlight(false);
    this.current = next;
    if (next) {
      if (next.kind === 'customer') next.customer.setHighlight(true);
      this._label = next.label;
      this.app.ui?.setPrompt(next.label);
      this.app.audio.play('hover', 0.25);
      if (next.id !== this.lastCurrentId) this.lastCurrentId = next.id;
    } else {
      this._label = null;
      this.app.ui?.clearPrompt();
      this.lastCurrentId = null;
    }
  }

  tryInteract() {
    if (this.scene.isUiOpen || this.scene.worldPaused) return false;
    const player = this.scene.player?.sprite;
    // Always re-check what is actually closest right now — the player may have
    // walked away from whatever was highlighted a moment ago.
    const item = (player ? this.nearest(player.x, player.y) : null) || this.current;
    if (!item) return false;
    this.run(item);
    return true;
  }

  run(item) {
    if (!item?.action) return;
    this.app.audio.play('click', 0.6);
    item.action(item);
  }

  requestInteract(id) {
    const item = this.all().find((entry) => entry.id === id);
    if (!item) return;
    const player = this.scene.player.sprite;
    const dist = Math.hypot(item.x - player.x, item.y - player.y);
    if (dist <= this.rangeFor(item, player.x, player.y) * 0.95) {
      this.run(item);
      return;
    }
    const nav = this.scene.playerNav || this.scene.nav;
    const behindCounter = this.scene.isBehindCounter?.(player.x, player.y);
    // Clicking a guest or counter station while working behind the counter
    // walks to the staff side opposite it, never around the counter into the
    // customer queue.
    const worksFromStaffSide = item.kind === 'customer' || item.staffSide;
    const staffStand = worksFromStaffSide && behindCounter
      ? nav.nearestWalkable(item.x, item.kind === 'customer' ? 226 : 208)
      : null;
    const stand = staffStand
      || item.stand
      || nav.nearestWalkable(item.x, item.y + 52)
      || { x: item.x, y: item.y + 60 };
    this.app.ui.toast('Walking over…', 'info', 900);
    this.scene.playerController.walkTo(stand.x, stand.y, () => {
      const close = this.nearest(this.scene.player.sprite.x, this.scene.player.sprite.y);
      if (close && close.id === id) this.run(close);
      else this.run(item);
    });
  }

  pointerIsTouch(pointer) {
    return !!(pointer?.wasTouch || pointer?.pointerType === 'touch');
  }

  onPointerDown(pointer) {
    if (pointer.rightButtonDown && pointer.rightButtonDown()) return;
    if (this.scene.isUiOpen || this.scene.worldPaused) return;
    if (this.scene.furnitureManager?.placement) return;

    // Touch taps are resolved on release so a sliding finger or a drag never
    // triggers an accidental walk or interaction. Mouse clicks stay immediate.
    if (this.pointerIsTouch(pointer)) {
      this.pendingTap = {
        id: pointer.id,
        x: pointer.x,
        y: pointer.y,
        worldX: pointer.worldX,
        worldY: pointer.worldY,
        time: performance.now(),
      };
      return;
    }
    this.handleTap(pointer.worldX, pointer.worldY, false);
  }

  onPointerUp(pointer, outside = false) {
    const tap = this.pendingTap;
    if (!tap || pointer.id !== tap.id) return;
    this.pendingTap = null;
    if (outside) return;
    if (this.scene.isUiOpen || this.scene.worldPaused) return;
    if (this.scene.furnitureManager?.placement) return;
    const moved = Math.hypot(pointer.x - tap.x, pointer.y - tap.y);
    const held = performance.now() - tap.time;
    // A short, stationary tap is a tap; a long press or drag is ignored.
    if (moved > 18 || held > 900) return;
    this.handleTap(tap.worldX, tap.worldY, true);
  }

  handleTap(wx, wy, touch = false) {
    const scale = this.scene.app?.layout?.scale || 1;
    // On small/far-away screens a finger needs a physically comfortable
    // target. Expand the hit radius in world units just for touch input.
    const touchMin = touch ? Math.min(64, 24 / Math.max(0.25, scale)) : 26;
    let target = null;
    let best = Infinity;
    for (const item of this.all()) {
      const baseR = item.clickRadius || 34;
      const r = touch ? Math.max(baseR * 1.2, touchMin) : baseR;
      const dx = item.x - wx;
      const dy = item.y - wy;
      const d = Math.hypot(dx, dy);
      if (d < Math.max(r, touch ? 34 : 26) && d < best) { best = d; target = item; }
    }
    if (target) {
      this.requestInteract(target.id);
      return;
    }
    // Click/tap the floor to walk there (only inside the café floor).
    if (wy > 120 && wy < 516 && wx > 20 && wx < 940) {
      this.scene.playerController.walkTo(wx, wy);
    }
  }
}
