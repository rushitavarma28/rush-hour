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
    const key = tray.map((d) => `${d.recipeId}:${Math.round(d.quality)}`).join('|');
    if (key === this.trayKey) return;
    this.trayKey = key;
    this.trayContainer.removeAll(true);
    tray.slice(0, 3).forEach((drink, i) => {
      const img = this.scene.add.image((i - (tray.length - 1) / 2) * 18, -i * 3, `drink_${drink.recipeId}`);
      img.setScale(0.68);
      img.setOrigin(0.5, 0.9);
      const shadow = this.scene.add.ellipse(0, 0, 12, 3, 0x2b1d14, 0.22);
      shadow.setPosition(img.x, 5);
      this.trayContainer.add(shadow);
      this.trayContainer.add(img);
      this.scene.tweens.add({
        targets: img,
        y: -i * 3 - 2,
        duration: 900 + i * 120,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }
}
