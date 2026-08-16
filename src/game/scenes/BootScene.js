import Phaser from 'phaser';
import { buildTextures } from '../pixelArt';
export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    const data = this.registry.get('initData') || { avatar: { outfit: '#7c3aed', accent: '#4c1d95' }, progress: {} };
    buildTextures(this, data.avatar.outfit, data.avatar.accent);
    this.scene.start('Town', data);
  }
}