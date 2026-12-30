import Phaser from 'phaser';

export class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.dir = 'down';
    this.animKey = '';
    this.stepTimer = 0;
    this.moving = false;

    this.sprite = scene.physics.add.sprite(x, y, 'person_player', 0);
    this.sprite.setOrigin(0.5, 1);
    this.sprite.setDepth(Math.round(y));
    this.sprite.body.setSize(18, 13);
    this.sprite.body.setOffset(7, 33);
    this.sprite.setCollideWorldBounds(false);

    this.shadow = scene.add.image(x, y + 1, 'fx_shadow')
      .setScale(0.85, 0.8)
      .setAlpha(0.55)
      .setDepth(Math.round(y) - 1);

    this.trayContainer = scene.add.container(x, y - 56).setDepth(Math.round(y) + 80);
    this.trayKey = '';

    // a soft little barista glow / name for readability in dark corners
    this.marker = null;
  }

  setPosition(x, y) {
    this.sprite.setPosition(x, y);
    this.sprite.body.reset(x, y);
    this.syncExtras();
  }

  update(dt) {
    const y = Math.round(this.sprite.y);
    this.sprite.setDepth(y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y + 1).setDepth(y - 1);
    this.trayContainer.setPosition(this.sprite.x, this.sprite.y - 54).setDepth(y + 80);
    if (this.moving) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.stepTimer = 0.34;
        this.scene.app.audio.play('step', 0.35);
      }
    }
  }

  setMoving(moving) {
    this.moving = moving;
  }

  setDirection(dir) {
    if (this.dir === dir) return;
    this.dir = dir;
    this.updateIdleFrame();
  }

  walk(dir) {
    this.dir = dir;
    const key = `walk_player_${dir}`;
    this.sprite.anims.play(key, true);
    this.animKey = key;
  }

  idle() {
    this.sprite.anims.stop();
    this.animKey = '';
    this.updateIdleFrame();
  }

  updateIdleFrame() {
    const row = { down: 0, left: 1, right: 2, up: 3 }[this.dir] ?? 0;
    this.sprite.setFrame(row * 4);
  }

  syncExtras() {
    const y = Math.round(this.sprite.y);
    this.shadow.setPosition(this.sprite.x, this.sprite.y + 1);
    this.trayContainer.setPosition(this.sprite.x, this.sprite.y - 54);
  }

  setTray(tray) {
    // Build a stable visual key covering every kind of physical tray item:
    // main drinks, separate extra-shot cups and carryable pastries.
    const key = (tray || []).map((it) => {
      const type = it.type || 'drink';
      const id = type === 'pastry' ? it.dessertId : type === 'extrashot' ? 'shot' : it.recipeId;
      return `${it.uid || ''}:${type}:${id}:${Math.round(it.quality ?? 0)}:${(it.addons || []).join('+')}`;
    }).join('|');
    if (key === this.trayKey) return;
    this.trayKey = key;
    this.trayContainer.removeAll(true);
    const items = (tray || []).slice(0, 6);
    if (!items.length) return;
    const n = items.length;
    // Up to three items sit comfortably in one row; bigger loads tighten up
    // and ride on a slightly wider wooden serving tray.
    const compact = n > 3;
    const spacing = compact ? 22 : 18;
    const startX = -((n - 1) * spacing) / 2;
    const boardW = (n - 1) * spacing + (compact ? 38 : 42);
    this.trayContainer.add(this.scene.add.ellipse(0, 7, boardW + 4, 12, 0x2b1d14, 0.22));
    this.trayContainer.add(this.scene.add.ellipse(0, 3, boardW, 13, 0x9a6b45, 0.97).setStrokeStyle(1.5, 0x4f3324, 0.95));
    this.trayContainer.add(this.scene.add.ellipse(0, 1.5, boardW - 7, 8, 0xc08e60, 0.85));
    items.forEach((item, i) => {
      const type = item.type || 'drink';
      const tex = type === 'pastry'
        ? `dessert_${item.dessertId}`
        : type === 'extrashot'
          ? 'drink_espresso'
          : `drink_${item.recipeId}`;
      if (!this.scene.textures.exists(tex)) return;
      const x = startX + i * spacing;
      const scale = compact
        ? (type === 'pastry' ? 0.66 : type === 'extrashot' ? 0.45 : 0.56)
        : (type === 'pastry' ? 0.8 : type === 'extrashot' ? 0.52 : 0.64);
      const baseY = type === 'pastry' ? -1 : type === 'extrashot' ? -1 : -i * 0.5;
      const shadow = this.scene.add.ellipse(x, 2, type === 'pastry' ? 15 : 12, 4, 0x2b1d14, 0.24);
      this.trayContainer.add(shadow);
      if (type === 'extrashot') {
        // A tiny saucer ring makes the separate espresso cup easy to read.
        const saucer = this.scene.add.ellipse(x, 1, 11, 3.2, 0xf6e7c9, 0.9)
          .setStrokeStyle(1, 0x6b4a32, 0.7);
        this.trayContainer.add(saucer);
      }
      const img = this.scene.add.image(x, baseY, tex)
        .setScale(scale)
        .setOrigin(0.5, 0.9);
      this.trayContainer.add(img);
      this.scene.tweens.add({
        targets: img,
        y: baseY - 2,
        duration: 900 + i * 120,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }
}
