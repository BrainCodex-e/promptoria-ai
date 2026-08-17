import Phaser from 'phaser';
import { ASSETS } from '../assetUrls';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Backgrounds
    this.load.image('worldBackground', ASSETS.worldBackground);
    this.load.image('treesBackground',  ASSETS.treesBackground);

    // Tilesets / atlases (loaded as images; we'll use crop regions in TownScene)
    this.load.image('worldTiles',      ASSETS.worldTiles);
    this.load.image('worldBuildings',  ASSETS.worldBuildings);
    this.load.image('worldTreeAssets', ASSETS.worldTreeAssets);
    this.load.image('worldRockProps',  ASSETS.worldRockProps);

    // Player spritesheets — confirmed frame sizes from README
    this.load.spritesheet('player_idle', ASSETS.playerIdle, { frameWidth: 64, frameHeight: 80 });
    this.load.spritesheet('player_run',  ASSETS.playerRun,  { frameWidth: 80, frameHeight: 80 });
    this.load.spritesheet('player_jump', ASSETS.playerJump, { frameWidth: 64, frameHeight: 64 });

    // NPC spritesheets
    this.load.spritesheet('creature_snail', ASSETS.creatureSnail, { frameWidth: 48, frameHeight: 32 });
    this.load.spritesheet('creature_bee',   ASSETS.creatureBee,   { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('npc_boar',       ASSETS.npcBoar,       { frameWidth: 32, frameHeight: 32 });

    // Portal
    this.load.image('portalAtlas', ASSETS.portalAtlas);
    this.load.image('portalSprite', ASSETS.portalSprite);

    // Swing / attack FX
    this.load.image('fxSwing', ASSETS.fxSwing);

    // FX spritesheets
    this.load.spritesheet('fx_shine',       ASSETS.fxShine,       { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('fx_exclamation', ASSETS.fxExclamation, { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('fx_walk_dust',   ASSETS.fxWalkDust,    { frameWidth: 16, frameHeight: 16 });

    // Collectibles
    this.load.spritesheet('item_gem',   ASSETS.itemGem,   { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('item_key',   ASSETS.itemKey,   { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('item_chest', ASSETS.itemChest, { frameWidth: 32, frameHeight: 32 });

    // Props
    this.load.image('propSign', ASSETS.propSign);
    this.load.image('hudBase',  ASSETS.hudBase);

    // 1-pixel helper for physics bodies
    const pix = this.textures.createCanvas('pixel', 1, 1);
    pix.getContext().fillStyle = '#ffffff';
    pix.getContext().fillRect(0, 0, 1, 1);
    pix.refresh();
  }

  create() {
    // Register a single cropped frame from the worldTiles source atlas.
    // Crop rect: x=0, y=0, width=80, height=48 — the grass-and-rock platform.
    const tiles = this.textures.get('worldTiles');
    if (tiles && !tiles.has('grass-platform')) {
      tiles.add('grass-platform', 0, 0, 0, 80, 48);
    }
    const data = this.registry.get('initData') || { avatar: {}, progress: {} };
    this.scene.start('Town', data);
  }
}