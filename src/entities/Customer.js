import Phaser from 'phaser';
import { RECIPES } from '../data/recipes.js';

const DIR_ROW = { down: 0, left: 1, right: 2, up: 3 };

export class Customer {
  constructor(scene, profile, opts = {}) {
    this.scene = scene;
    this.profile = profile;
    this.id = profile.id;
    this.name = profile.name;
    this.uid = opts.uid || `cust_${Math.random().toString(36).slice(2, 9)}`;
    this.isRegular = !!opts.isRegular;
    this.look = profile.look;
    this.state = 'entering'; // entering | ordering | toSeat | seated | leaving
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

    const x = opts.x ?? 480;
    const y = opts.y ?? 507;
    this.container = scene.add.container(x, y).setDepth(Math.round(y));
    this.shadow = scene.add.image(0, 2, 'fx_shadow').setScale(0.75, 0.7).setAlpha(0.5);
    this.sprite = scene.add.sprite(0, 0, `person_${this.id}`, 0).setOrigin(0.5, 1);
    this.container.add([this.shadow, this.sprite]);

    this.bubble = scene.add.container(0, -82);
    this.bubbleBg = scene.add.graphics();
    this.bubbleIcon = scene.add.image(-34, -12, 'drink_latte').setScale(0.62);
    this.bubbleText = scene.add.text(-20, -11, '', {
      fontFamily: 'VT323', fontSize: '15px', color: '#2b211b', resolution: 2,
    }).setOrigin(0, 0.5);
    this.nameText = scene.add.text(0, -30, profile.name.split(' ')[0], {
      fontFamily: 'Pixelify', fontSize: '10px', color: '#2b211b', resolution: 2,
    }).setOrigin(0.5, 0.5);
    this.patienceGfx = scene.add.graphics();
    this.bubble.add([this.bubbleBg, this.bubbleIcon, this.bubbleText, this.nameText, this.patienceGfx]);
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
    this.container.setPosition(seat.x, seat.y);
    this.container.setDepth(Math.round(seat.y) + 40);
    this.dir = seat.facing || 'down';
    this.sprite.anims.stop();
    this.sprite.setFrame(DIR_ROW[this.dir] * 4 + 3);
    this.showBubble();
  }

  standUp() {
    this.sitting = false;
    this.sprite.anims.stop();
    this.sprite.setFrame(DIR_ROW[this.dir] * 4);
  }

  setOrder(order) {
    this.order = order;
    if (!order) return;
    const recipe = RECIPES[order.drinkId];
    if (!recipe) return;
    this.bubbleIcon.setTexture(`drink_${order.drinkId}`);
    this.bubbleText.setText(recipe.name);
    const textW = Math.max(56, this.bubbleText.width + 60);
    this.drawBubble(textW);
  }

  drawBubble(w) {
    const g = this.bubbleBg;
    g.clear();
    const h = 27;
    g.fillStyle(0xf6e7c9, 0.97);
    g.lineStyle(2, 0x2b211b, 1);
    g.fillRoundedRect(-w / 2, -h + 6, w, h, 3);
    g.strokeRoundedRect(-w / 2, -h + 6, w, h, 3);
    // tail
    g.fillStyle(0xf6e7c9, 1);
    g.fillTriangle(-4, 7, 4, 7, 0, 15);
    g.lineStyle(2, 0x2b211b, 1);
    g.lineBetween(-4, 7, 0, 14);
    g.lineBetween(4, 7, 0, 14);
    // little top fold for a paper-ticket feel
    g.fillStyle(0xd69a62, 0.8);
    g.fillRect(-w / 2 + 2, -h + 8, w - 4, 2);
    this.bubbleIcon.setPosition(-w / 2 + 17, -7);
    this.bubbleText.setPosition(-w / 2 + 32, -7);
    this.nameText.setPosition(0, -h - 3);
    this.drawPatience();
  }

  drawPatience() {
    const g = this.patienceGfx;
    g.clear();
    if (!this.patienceActive || this.state === 'leaving') return;
    const w = 52;
    const x = -w / 2;
    const y = 11;
    const p = Math.max(0, Math.min(1, this.patience));
    g.fillStyle(0x2b211b, 0.35);
    g.fillRect(x - 1, y - 1, w + 2, 7);
    g.fillStyle(0x3d2e23, 0.9);
    g.fillRect(x, y, w, 5);
    const col = p > 0.55 ? 0x6f8f62 : p > 0.25 ? 0xe9b965 : 0xd97a5f;
    g.fillStyle(col, 1);
    g.fillRect(x, y, Math.max(1, w * p), 5);
    g.fillStyle(0xf6e7c9, 0.35);
    g.fillRect(x, y, Math.max(1, w * p), 1);
  }

  updatePatience(dt) {
    this.patience = Math.max(0, this.patience - dt / this.patienceMax);
    this.drawPatience();
    if (this.patience <= 0.02 && this.state !== 'leaving') {
      this.patienceExpired = true;
    }
  }

  startPatience(seconds) {
    this.patienceMax = seconds;
    this.patience = 1;
    this.patienceActive = true;
    this.drawPatience();
  }

  patienceRatio() {
    return Math.max(0, Math.min(1, this.patience));
  }

  showBubble() {
    this.bubble.setVisible(true);
    this.bubble.setAlpha(0);
    this.bubble.y = -72;
    this.scene.tweens.add({
      targets: this.bubble,
      alpha: 1,
      y: -82,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  hideBubble() {
    this.scene.tweens.add({
      targets: this.bubble,
      alpha: 0,
      duration: 150,
      onComplete: () => this.bubble.setVisible(false),
    });
  }

  popEmote(texture = 'fx_heart', tint) {
    if (this.emote) this.emote.destroy();
    const img = this.scene.add.image(this.container.x, this.container.y - 58, texture).setDepth(9000);
    if (tint) img.setTint(tint);
    this.emote = img;
    this.scene.tweens.add({
      targets: img,
      y: img.y - 22,
      alpha: 0,
      duration: 1000,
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
    this.container.destroy();
    if (this.emote) this.emote.destroy();
  }
}
