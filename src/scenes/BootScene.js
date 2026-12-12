import Phaser from 'phaser';
import { generateArt } from '../game/art/index.js';
import { app } from '../app.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  async create() {
    try {
      await Promise.all([
        document.fonts.load('16px Pixelify'),
        document.fonts.load('24px Pixelify'),
        document.fonts.load('16px VT323'),
        document.fonts.load('24px VT323'),
      ]);
      await document.fonts.ready;
    } catch {
      /* fonts are a nice-to-have; the fallback still works */
    }
    const art = generateArt(this);
    app.icons = art.icons;
    app.looks = art.looks;
    this.scene.start('Menu');
  }
}
