import Phaser from 'phaser';
import { ASSETS } from '../assetUrls';
import { WG_ASSETS, WG_KEYS } from '@/game/assets/whisperingGrove';
import { CHARACTER_ASSETS, defineCharacterAnimations } from '../playerCharacter';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Tilesets / atlases (loaded as images; we'll use crop regions in TownScene)
    this.load.image('worldTiles',      ASSETS.worldTiles);
    this.load.image('worldBuildings',  ASSETS.worldBuildings);
    this.load.image('worldTreeAssets', ASSETS.worldTreeAssets);
    this.load.image('worldRockProps',  ASSETS.worldRockProps);

    // Layer-compatible heroes use 80x64 cells; the archer uses 64x64 cells.
    Object.entries(CHARACTER_ASSETS).forEach(([key, url]) => {
      this.load.spritesheet(key, url, { frameWidth: key === 'hero_archer' ? 64 : 80, frameHeight: 64 });
    });

    // NPC spritesheets
    this.load.spritesheet('creature_snail', ASSETS.creatureSnail, { frameWidth: 48, frameHeight: 32 });
    this.load.spritesheet('creature_bee',   ASSETS.creatureBee,   { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('npc_boar',       ASSETS.npcBoar,       { frameWidth: 32, frameHeight: 32 });

    // Portal
    this.load.image('portalAtlas', ASSETS.portalAtlas);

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

    // Licensed fantasy hub art. These are individual transparent layers and
    // props, not full atlas images rendered as scenery.
    ['Sky', 'Mountains', 'Castle', 'ForestFar', 'ForestMid', 'ForestFront'].forEach(name => {
      this.load.image(`town_bg_${name.toLowerCase()}`, ASSETS[`townBg${name}`]);
    });
    this.load.image('town_floor_tiles', ASSETS.townFloorTiles);
    this.load.image('town_tree_oak', ASSETS.townTreeOak);
    this.load.image('town_tree_willow', ASSETS.townTreeWillow);
    this.load.image('town_tent', ASSETS.townTent);
    this.load.image('stage1_bg', ASSETS.stage1Bg);
    this.load.image('stage2_bg', ASSETS.stage2Bg);
    this.load.image('stage3_bg', ASSETS.stage3Bg);
    this.load.image('stage4_bg', ASSETS.stage4Bg);
    this.load.image('stage5_bg', ASSETS.stage5Bg);
    this.load.image('stage6_bg', ASSETS.stage6Bg);
    this.load.image('boss_bg', ASSETS.bossBg);
    this.load.image('boss_guardian', ASSETS.bossGuardian);

    // Whispering Grove map assets
    // Chroma-keyed sprites (magenta background) — loaded as _raw, keyed in create()
    // Load with CORS so the pixels can be read for chroma keying.
    this.load.crossOrigin = 'anonymous';
    this.load.image(WG_KEYS.treeHollow + '_raw', WG_ASSETS.trees.hollow);
    this.load.image(WG_KEYS.treeLeafy + '_raw', WG_ASSETS.trees.leafy);
    this.load.image(WG_KEYS.vine + '_raw', WG_ASSETS.climbables.vine);
    this.load.image(WG_KEYS.rope + '_raw', WG_ASSETS.climbables.rope);
    this.load.image(WG_KEYS.propMushroom + '_raw', WG_ASSETS.props.mushroom);
    this.load.image(WG_KEYS.propFern + '_raw', WG_ASSETS.props.fern);
    this.load.image(WG_KEYS.propBush + '_raw', WG_ASSETS.props.bush);
    this.load.image(WG_KEYS.propRock + '_raw', WG_ASSETS.props.rock);
    this.load.crossOrigin = false;
    // Opaque / additive-blend assets (used directly)
    this.load.image(WG_KEYS.bgFar, WG_ASSETS.backgrounds.far);
    this.load.image(WG_KEYS.bgMid, WG_ASSETS.backgrounds.mid);
    this.load.image(WG_KEYS.bgNear, WG_ASSETS.backgrounds.near);
    this.load.image(WG_KEYS.bgNearForeground, WG_ASSETS.backgrounds.nearForeground);
    this.load.image(WG_KEYS.bgForeground, WG_ASSETS.backgrounds.foreground);
    this.load.image(WG_KEYS.platMid, WG_ASSETS.platforms.mid);
    this.load.image(WG_KEYS.platLeft, WG_ASSETS.platforms.left);
    this.load.image(WG_KEYS.platRight, WG_ASSETS.platforms.right);
    this.load.image(WG_KEYS.platIsland, WG_ASSETS.platforms.island);
    this.load.image(WG_KEYS.platBranch, WG_ASSETS.platforms.branch);
    this.load.image(WG_KEYS.portalBlue, WG_ASSETS.portals.blue);
    this.load.image(WG_KEYS.portalAmber, WG_ASSETS.portals.amber);
    this.load.image(WG_KEYS.monWisp, WG_ASSETS.monsters.wisp);

    // 1-pixel helper for physics bodies
    const pix = this.textures.createCanvas('pixel', 1, 1);
    pix.getContext().fillStyle = '#ffffff';
    pix.getContext().fillRect(0, 0, 1, 1);
    pix.refresh();
  }

  create() {
    // Animations are global in Phaser — define them once here so every scene
    // (Town + Region) can use them without re-creating.
    this._defineAnims();

    // Register a single cropped frame from the worldTiles source atlas.
    // Crop rect: x=0, y=0, width=80, height=48 — the grass-and-rock platform.
    const tiles = this.textures.get('worldTiles');
    if (tiles && !tiles.has('grass-platform')) {
      tiles.add('grass-platform', 0, 0, 0, 80, 48);
    }
    const townTiles = this.textures.get('town_floor_tiles');
    if (townTiles && !townTiles.has('town-ground')) {
      townTiles.add('town-ground', 0, 16, 0, 64, 16);
    }
    this._chromaKeyAssets();
    const data = this.registry.get('initData') || { avatar: {}, progress: {} };
    this.scene.start('Town', data);
  }

  // Strip the solid magenta background from sprites generated for chroma keying,
  // producing real transparent PNGs (no checkerboard, no CSS fakes).
  _chromaKeyAssets() {
    [WG_KEYS.treeHollow, WG_KEYS.treeLeafy, WG_KEYS.vine, WG_KEYS.rope,
     WG_KEYS.propMushroom, WG_KEYS.propFern, WG_KEYS.propBush, WG_KEYS.propRock
    ].forEach(k => this._chromaKey(k + '_raw', k));
  }

  _chromaKey(rawKey, destKey) {
    try {
      const src = this.textures.get(rawKey);
      if (!src || src.key === '__MISSING') return;
      const img = src.getSourceImage();
      const canvas = this.textures.createCanvas(destKey, img.width, img.height);
      const ctx = canvas.getContext();
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, img.width, img.height);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 170 && d[i + 2] > 170 && d[i + 1] < 130) d[i + 3] = 0;
      }
      ctx.putImageData(data, 0, 0);
      canvas.refresh();
    } catch (e) {
      // Canvas tainted (CORS unavailable) or other failure — drop the sprite
      // rather than render a magenta/checkerboard background.
      try { this.textures.remove(destKey); } catch (_) {}
    }
  }

  _defineAnims() {
    defineCharacterAnimations(this);
    if (this.anims.exists('snail_walk')) return;
    this.anims.create({ key: 'snail_walk', frames: this.anims.generateFrameNumbers('creature_snail', { start: 0, end: 7 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'bee_fly',    frames: this.anims.generateFrameNumbers('creature_bee',   { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'boar_idle',  frames: this.anims.generateFrameNumbers('npc_boar',       { start: 0, end: 5 }), frameRate: 6, repeat: -1 });
    this.anims.create({ key: 'shine',      frames: this.anims.generateFrameNumbers('fx_shine',       { start: 0, end: 4 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'exclaim',    frames: this.anims.generateFrameNumbers('fx_exclamation', { start: 0, end: 6 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'dust',       frames: this.anims.generateFrameNumbers('fx_walk_dust',   { start: 0, end: 7 }), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'gem_spin',   frames: this.anims.generateFrameNumbers('item_gem',       { start: 0, end: 4 }), frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'key_spin',   frames: this.anims.generateFrameNumbers('item_key',       { start: 0, end: 4 }), frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'chest_open', frames: this.anims.generateFrameNumbers('item_chest',     { start: 0, end: 3 }), frameRate: 6,  repeat: 0 });
  }
}
