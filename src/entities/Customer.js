import { RECIPES, DESSERTS, ADDONS } from '../data/recipes.js';

const DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };
const SANS = "'Avenir Next', 'Segoe UI', system-ui, -apple-system, sans-serif";

// ---------------------------------------------------------------------
// A café guest: illustrated sprite, soft idle life, and a roomy
// order ticket that keeps its typography readable at 1:1 resolution.
// ---------------------------------------------------------------------
export class Customer {
  constructor(scene, profile, opts = {}) {
    this.scene = scene;
    this.profile = profile;
    this.id = profile.id;
    this.name = profile.name;
    this.uid = opts.uid || `cust_${Math.random().toString(36).slice(2, 9)}`;
    this.isRegular = !!opts.isRegular;
    this.look = profile.look;
    this.state = 'entering'; // entering | ordering | toSeat | seated | served | leaving
    this.order = null;
    this.seat = null;
    this.path = [];
    this.pathIndex = 0;
    this.walking = false;
    this.sitting = false;
    this.dir = 'down';
    this.animKey = '';
    this.patience = 1;
    this.patienceMax = 50 * (profile.patience ?? 1);
    this.patienceActive = false;
    this.servable = false;
    this.emoted = false;
    this.patienceGfx = null;
    this._layout = null;
    this.bubbleDX = 0;
    this.bubbleDY = 0;
    this.bubbleBaseY = -50;
    this._lastPatiencePct = -1;
    this.fidgetIn = 3200 + Math.random() * 5200;
    this.servedDrink = null;

    const x = opts.x ?? 480;
    const y = opts.y ?? 507;
    this.container = scene.add.container(x, y).setDepth(Math.round(y));
    this.shadow = scene.add.image(0, 2, 'fx_shadow').setScale(0.75, 0.7).setAlpha(0.5);
    this.sprite = scene.add.sprite(0, 0, `person_${this.id}`, 0).setOrigin(0.5, 1);
    this.container.add([this.shadow, this.sprite]);

    // A gentle breath keeps every guest feeling present while they wait.
    this.breathTween = scene.tweens.add({
      targets: this.sprite,
      scaleY: { from: 1, to: 1.018 },
      duration: 1600 + Math.random() * 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.fidgetTween = null;

    // ---- Order bubble ------------------------------------------------
    // Positioned just above the guest's head (bubble local y = 0 is the
    // tail tip). The card itself is drawn upward from there.
    this.bubble = scene.add.container(0, -50);
    this.bubbleBg = scene.add.graphics();
    this.patienceGfx = scene.add.graphics();
    this.nameText = scene.add.text(0, 0, '', {
      fontFamily: SANS, fontSize: '10px', fontStyle: 'bold', color: '#6a4c38',
      resolution: 2,
    }).setOrigin(0, 0.5);
    this.drinkIcon = scene.add.image(0, 0, 'drink_latte').setDisplaySize(20, 20);
    this.drinkText = scene.add.text(0, 0, '', {
      fontFamily: SANS, fontSize: '12px', fontStyle: 'bold', color: '#2b211b',
      wordWrap: { width: 104, useAdvancedWrap: true }, lineSpacing: 1, resolution: 2,
    }).setOrigin(0, 0.5);
    this.sideIcon = scene.add.image(0, 0, 'dessert_croissant').setDisplaySize(15, 15);
    this.sideText = scene.add.text(0, 0, '', {
      fontFamily: SANS, fontSize: '11px', fontStyle: 'bold', color: '#5a4332',
      wordWrap: { width: 100, useAdvancedWrap: true }, lineSpacing: 1, resolution: 2,
    }).setOrigin(0, 0.5);
    this.addonText = scene.add.text(0, 0, '', {
      fontFamily: SANS, fontSize: '10px', fontStyle: 'bold', color: '#96452f',
      wordWrap: { width: 104, useAdvancedWrap: true }, lineSpacing: 1, resolution: 2,
    }).setOrigin(0, 0.5);
    this.bubble.add([
      this.bubbleBg, this.patienceGfx, this.nameText,
      this.drinkIcon, this.drinkText, this.sideIcon, this.sideText, this.addonText,
    ]);
    this.bubble.setVisible(false);
    this.container.add(this.bubble);

    this.emote = null;
    this.playIdle();
  }

  get x() { return this.container.x; }
  get y() { return this.container.y; }
  get screenY() { return this.container.y; }

  playIdle() {
    this.sprite.anims.stop();
    this.animKey = '';
    this.sprite.setFrame(DIR_ROW[this.dir] * 4);
  }

  walk(dir) {
    this.dir = dir;
    if (this.sprite.angle !== 0) this.sprite.setAngle(0);
    const key = `walk_${this.id}_${dir}`;
    if (this.animKey !== key) {
      this.sprite.anims.play(key, true);
      this.animKey = key;
    }
  }

  setPath(points, onArrive, speed = 82) {
    this.path = points && points.length ? points : [];
    this.pathIndex = 0;
    this.walking = this.path.length > 0;
    this.onArrive = onArrive;
    this.moveSpeed = speed;
    this.sitting = false;
    if (!this.walking && onArrive) onArrive();
  }

  update(dtMs) {
    const dt = Math.min(0.05, dtMs / 1000);
    if (this.walking) {
      const target = this.path[this.pathIndex];
      if (!target) {
        this.finishPath();
      } else {
        const dx = target.x - this.container.x;
        const dy = target.y - this.container.y;
        const dist = Math.hypot(dx, dy);
        const step = this.moveSpeed * dt;
        if (dist <= Math.max(2, step)) {
          this.container.x = target.x;
          this.container.y = target.y;
          this.pathIndex += 1;
          if (this.pathIndex >= this.path.length) this.finishPath();
        } else {
          this.container.x += (dx / dist) * step;
          this.container.y += (dy / dist) * step;
          if (Math.abs(dx) > Math.abs(dy) * 0.8) this.walk(dx > 0 ? 'right' : 'left');
          else this.walk(dy > 0 ? 'down' : 'up');
        }
      }
    } else if (!this.sitting && ['ordering', 'seated'].includes(this.state)) {
      // small, occasional weight shift while standing at the counter
      this.fidgetIn -= dtMs;
      if (this.fidgetIn <= 0) {
        this.fidgetIn = 3800 + Math.random() * 5200;
        if (!this.fidgetTween || !this.fidgetTween.isPlaying()) {
          const dirn = Math.random() < 0.5 ? -1 : 1;
          this.fidgetTween = this.scene.tweens.add({
            targets: this.sprite,
            angle: { from: 0, to: dirn * 2.4 },
            duration: 190,
            yoyo: true,
            ease: 'Sine.easeInOut',
          });
        }
      }
    }
    this.container.setDepth(Math.round(this.container.y) + (this.sitting ? 40 : 0));
    if (this.patienceActive) this.updatePatience(dt);
  }

  finishPath() {
    this.walking = false;
    this.animKey = '';
    this.sprite.anims.stop();
    const cb = this.onArrive;
    this.onArrive = null;
    if (cb) cb();
  }

  sit(seat) {
    this.seat = seat;
    this.state = 'seated';
    this.sitting = true;
    this.sprite.setAngle(0);
    this.container.setPosition(seat.x, seat.y);
    this.container.setDepth(Math.round(seat.y) + 40);
    this.dir = seat.facing || 'down';
    this.sprite.anims.stop();
    this.sprite.setFrame(DIR_ROW[this.dir] * 4 + 3);
    this.showBubble();
  }

  standUp() {
    this.sitting = false;
    this.sprite.setAngle(0);
    this.sprite.anims.stop();
    this.sprite.setFrame(DIR_ROW[this.dir] * 4);
  }

  // -----------------------------------------------------------------
  // Order bubble layout & drawing
  // -----------------------------------------------------------------
  setOrder(order) {
    this.order = order;
    if (!order) return;
    const recipe = RECIPES[order.drinkId];
    if (!recipe) return;
    const regularMark = this.isRegular ? '✦ ' : '';
    this.nameText.setText(`${regularMark}${this.name.split(' ')[0]}`);

    const drinkServed = !!order.drinkServed;
    this.drinkIcon.setTexture(`drink_${order.drinkId}`).setAlpha(drinkServed ? 0.55 : 1);
    this.drinkText.setText((drinkServed ? '✓ ' : '') + recipe.name);
    this.drinkText.setColor(drinkServed ? '#5f7d57' : '#2b211b');

    const hasDessert = !!order.dessertId && !!DESSERTS[order.dessertId];
    if (hasDessert) {
      const d = DESSERTS[order.dessertId];
      const done = !!order.dessertServed;
      this.sideIcon.setVisible(true).setTexture(`dessert_${d.id}`).setAlpha(done ? 0.55 : 1);
      this.sideText.setVisible(true).setText((done ? '✓ ' : '') + d.name).setColor(done ? '#5f7d57' : '#5a4332');
    } else {
      this.sideIcon.setVisible(false);
      this.sideText.setVisible(false).setText('');
    }

    const addons = Array.isArray(order.addons) ? order.addons : [];
    if (addons.length) {
      const labels = addons.map((a) => ADDONS[a]?.label || a).join(' + ');
      this.addonText.setVisible(true).setText(`＋ ${labels}`);
    } else {
      this.addonText.setVisible(false).setText('');
    }
    this.layoutBubble();
  }

  layoutBubble() {
    const order = this.order;
    const padX = 9;
    const padTop = 10;
    const padBottom = 7;
    const rows = [];

    const nameH = Math.max(11, this.nameText.height);
    rows.push({ key: 'name', h: nameH, gap: 2, w: this.nameText.width });
    const drinkH = Math.max(20, this.drinkText.height);
    rows.push({ key: 'drink', h: drinkH, gap: 2, w: 20 + 5 + this.drinkText.width, iconW: 20, gapX: 5 });
    if (order?.dessertId && DESSERTS[order.dessertId]) {
      const sideH = Math.max(15, this.sideText.height);
      rows.push({ key: 'side', h: sideH, gap: 2, w: 15 + 4 + this.sideText.width, iconW: 15, gapX: 4 });
    }
    if (order?.addons?.length) {
      const addonH = Math.max(12, this.addonText.height);
      rows.push({ key: 'addon', h: addonH, gap: 1, w: this.addonText.width });
    }

    let contentW = 90;
    for (const r of rows) contentW = Math.max(contentW, r.w);
    contentW = Math.min(132, contentW);
    const w = Math.round(contentW + padX * 2);
    let contentH = 0;
    rows.forEach((r, i) => { contentH += r.h + (i < rows.length - 1 ? r.gap : 0); });
    const barH = 4;
    const barGap = 5;
    const h = Math.round(padTop + contentH + barGap + barH + padBottom);

    const left = -w / 2;
    const top = -1 - h;
    const innerX = left + padX;
    let y = top + padTop;

    for (const r of rows) {
      const cy = y + r.h / 2;
      if (r.key === 'name') {
        this.nameText.setPosition(innerX, cy);
      } else if (r.key === 'drink') {
        this.drinkIcon.setPosition(innerX + r.iconW / 2, cy);
        this.drinkText.setPosition(innerX + r.iconW + r.gapX, cy);
      } else if (r.key === 'side') {
        this.sideIcon.setPosition(innerX + r.iconW / 2, cy);
        this.sideText.setPosition(innerX + r.iconW + r.gapX, cy);
      } else if (r.key === 'addon') {
        this.addonText.setPosition(innerX, cy);
      }
      y += r.h + r.gap;
    }

    const accent = this.isRegular ? '#7e9b7a' : (order?.addons?.length ? '#d97a5f' : '#d69a62');
    this._layout = {
      w, h, left, top, accent,
      patience: { x: innerX, y: top + h - padBottom - barH, w: w - padX * 2, h: barH },
    };
    this.drawBubble();
  }

  drawBubble() {
    const L = this._layout;
    if (!L) return;
    const g = this.bubbleBg;
    g.clear();
    const { w, h, left, top } = L;
    // The tail leans and stretches so it keeps pointing at the guest even
    // when the card has been nudged sideways or lifted to avoid a neighbour.
    const anchorX = -this.bubbleDX;
    const anchorY = 7 - this.bubbleDY;
    const apexX = Math.max(left + 6, Math.min(left + w - 6, anchorX));
    const tail = Math.max(left + 16, Math.min(left + w - 16, apexX));
    // soft drop shadow + tail shadow
    g.fillStyle(0x1a120d, 0.2);
    g.fillRoundedRect(left + 2, top + 3, w, h, 11);
    g.fillStyle(0x1a120d, 0.2);
    g.fillTriangle(tail - 6 + 2, -1 + 3, tail + 6 + 2, -1 + 3, apexX + 2, anchorY + 1);
    // card
    g.fillStyle(0xfff7e8, 0.985);
    g.fillRoundedRect(left, top, w, h, 11);
    // top accent strip
    g.fillStyle(PhaserColor(L.accent), 1);
    g.fillRoundedRect(left, top, w, 5, { tl: 11, tr: 11, bl: 0, br: 0 });
    // tail fill first, then border so the card/tail join reads cleanly
    g.fillStyle(0xfff7e8, 0.985);
    g.fillTriangle(tail - 7, -2, tail + 7, -2, apexX, anchorY);
    g.lineStyle(1.6, 0x2b211b, 0.92);
    g.strokeRoundedRect(left, top, w, h, 11);
    g.lineStyle(1.6, 0x2b211b, 0.92);
    g.lineBetween(tail - 7, -1.6, apexX, anchorY);
    g.lineBetween(tail + 7, -1.6, apexX, anchorY);
    this.drawPatience();
  }

  drawPatience() {
    const g = this.patienceGfx;
    g.clear();
    const L = this._layout;
    if (!L) return;
    const b = L.patience;
    g.fillStyle(0x2b211b, 0.14);
    g.fillRoundedRect(b.x, b.y, b.w, b.h, 3);
    if (!this.patienceActive || this.state === 'leaving' || this.state === 'served') return;
    const p = Math.max(0, Math.min(1, this.patience));
    const col = p > 0.55 ? 0x6f8f62 : p > 0.25 ? 0xd9a24a : 0xd97a5f;
    g.fillStyle(col, 1);
    g.fillRoundedRect(b.x, b.y, Math.max(2, b.w * p), b.h, 3);
  }

  updatePatience(dt) {
    this.patience = Math.max(0, this.patience - dt / this.patienceMax);
    const pct = Math.round(this.patience * 100);
    if (pct !== this._lastPatiencePct) {
      this._lastPatiencePct = pct;
      this.drawPatience();
    }
    if (this.patience <= 0.02 && this.state !== 'leaving') {
      this.patienceExpired = true;
    }
  }

  startPatience(seconds) {
    this.patienceMax = seconds;
    this.patience = 1;
    this.patienceActive = true;
    this._lastPatiencePct = 100;
    this.drawPatience();
  }

  patienceRatio() {
    return Math.max(0, Math.min(1, this.patience));
  }

  setBubbleOffset(dx, dy) {
    const nx = Math.abs(dx) < 0.5 ? 0 : Math.round(dx * 2) / 2;
    const ny = Math.abs(dy) < 0.5 ? 0 : Math.round(dy * 2) / 2;
    if (nx === this.bubbleDX && ny === this.bubbleDY) return;
    this.bubbleDX = nx;
    this.bubbleDY = ny;
    this.bubble.x = nx;
    // Keep a running show tween from snapping back to the old offset.
    if (this.bubble.alpha > 0.5) this.bubble.y = this.bubbleBaseY + ny;
    if (this._layout) this.drawBubble();
  }

  showBubble() {
    if (!this._layout) return;
    const alreadyVisible = this.bubble.visible && this.bubble.alpha > 0.5;
    this.bubble.setVisible(true);
    if (alreadyVisible) return;
    this.bubble.setAlpha(0);
    this.bubble.y = this.bubbleBaseY - 6;
    this.scene.tweens.add({
      targets: this.bubble,
      alpha: 1,
      y: this.bubbleBaseY + this.bubbleDY,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  hideBubble() {
    this.scene.tweens.killTweensOf(this.bubble);
    this.bubbleDX = 0;
    this.bubbleDY = 0;
    this.bubble.x = 0;
    this.bubble.y = this.bubbleBaseY;
    this.scene.tweens.add({
      targets: this.bubble,
      alpha: 0,
      duration: 150,
      onComplete: () => this.bubble.setVisible(false),
    });
  }

  popEmote(texture = 'fx_heart', tint) {
    if (this.emote) this.emote.destroy();
    const img = this.scene.add.image(this.container.x, this.container.y - 60, texture).setDepth(9000).setScale(0.7);
    if (tint) img.setTint(tint);
    this.emote = img;
    this.scene.tweens.add({
      targets: img,
      y: img.y - 26,
      scale: 1.05,
      alpha: { from: 1, to: 0 },
      duration: 1050,
      ease: 'Sine.easeOut',
      onComplete: () => { img.destroy(); if (this.emote === img) this.emote = null; },
    });
  }

  setHighlight(on) {
    if (on) this.sprite.setTint(0xfff0c4);
    else this.sprite.clearTint();
  }

  setVisible(v) {
    this.container.setVisible(v);
  }

  destroy() {
    this.breathTween?.stop();
    this.fidgetTween?.stop();
    this.scene.tweens.killTweensOf(this.bubble);
    this.container.destroy();
    if (this.emote) {
      this.emote.destroy();
      this.emote = null;
    }
  }
}

// Small helper: accept '#rrggbb' or 0xrrggbb for graphics fills.
function PhaserColor(color) {
  if (typeof color === 'number') return color;
  return parseInt(String(color).replace('#', ''), 16) || 0xd69a62;
}
