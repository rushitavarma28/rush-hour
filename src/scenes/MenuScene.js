import Phaser from 'phaser';
import { app } from '../app.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create() {
    this.app = app;
    this.cameras.main.setBackgroundColor('#1b1511');
    this.add.image(0, 0, 'room').setOrigin(0, 0);

    // A soft, moody evening wash over the café.
    const wash = this.add.rectangle(0, 0, 960, 540, 0x17110d, 0.28).setOrigin(0);
    wash.setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Warm pools of light in the windows and over the counter.
    const glows = [
      { x: 150, y: 210, s: 2.8, a: 0.18 },
      { x: 790, y: 210, s: 2.8, a: 0.18 },
      { x: 230, y: 230, s: 3.4, a: 0.12 },
      { x: 640, y: 230, s: 3.0, a: 0.12 },
    ];
    for (const g of glows) {
      const img = this.add.image(g.x, g.y, 'fx_glow').setScale(g.s).setAlpha(g.a);
      img.setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: img,
        alpha: { from: g.a * 0.7, to: g.a * 1.25 },
        duration: 2400 + Math.random() * 1800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Steam above the espresso machine, drifting into the menu.
    for (let i = 0; i < 4; i++) {
      const steam = this.add.image(214 + i * 16, 196, 'fx_steam').setAlpha(0);
      steam.setScale(1 + Math.random() * 0.6).setDepth(50);
      this.tweens.add({
        targets: steam,
        y: 150 - Math.random() * 30,
        alpha: { from: 0.32, to: 0 },
        duration: 2600 + Math.random() * 1800,
        delay: i * 700,
        repeat: -1,
        ease: 'Sine.easeOut',
      });
    }

    // The café cat, asleep on the counter.
    const cat = this.add.image(650, 212, 'cat_sleep').setOrigin(0.5, 1).setDepth(60);
    this.tweens.add({
      targets: cat,
      scaleY: { from: 1, to: 1.05 },
      duration: 1600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Tiny dust motes in the window light.
    for (let i = 0; i < 14; i++) {
      const dust = this.add.image(120 + Math.random() * 720, 150 + Math.random() * 260, 'fx_dust')
        .setAlpha(0.12 + Math.random() * 0.22)
        .setScale(0.6 + Math.random() * 0.8)
        .setDepth(70);
      this.tweens.add({
        targets: dust,
        y: dust.y - 24 - Math.random() * 40,
        x: dust.x + (Math.random() - 0.5) * 26,
        alpha: { from: dust.alpha, to: 0.02 },
        duration: 5000 + Math.random() * 6000,
        delay: Math.random() * 4000,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.add.image(0, 0, 'vignette').setOrigin(0).setAlpha(0.55).setDepth(100);

    app.ui.showMenu();

    this.input.keyboard.on('keydown-ESC', () => {
      // Let the UI close any menu overlay; otherwise do nothing here.
      app.ui.handleEscape();
    });
  }
}
