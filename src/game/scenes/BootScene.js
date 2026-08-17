import Phaser from 'phaser';
import { ASSETS } from '../assetUrls';
import { WG_ASSETS, WG_KEYS } from '@/game/assets/whisperingGrove';

export default class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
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

    // Whispering Grove map assets (illustrated art)
    this.load.image(WG_KEYS.bgFar, WG_ASSETS.backgrounds.far);
    this.load.image(WG_KEYS.bgMid, WG_ASSETS.backgrounds.mid);
    this.load.image(WG_KEYS.bgNear, WG_ASSETS.backgrounds.near);
    this.load.image(WG_KEYS.bgForeground, WG_ASSETS.backgrounds.foreground);
    this.load.image(WG_KEYS.platMid, WG_ASSETS.platforms.mid);
    this.load.image(WG_KEYS.platLeft, WG_ASSETS.platforms.left);
    this.load.image(WG_KEYS.platRight, WG_ASSETS.platforms.right);
    this.load.image(WG_KEYS.platIsland, WG_ASSETS.platforms.island);
    this.load.image(WG_KEYS.platBranch, WG_ASSETS.platforms.branch);
    this.load.image(WG_KEYS.vine, WG_ASSETS.climbables.vine);
    this.load.image(WG_KEYS.rope, WG_ASSETS.climbables.rope);
    this.load.image(WG_KEYS.portalBlue, WG_ASSETS.portals.blue);
    this.load.image(WG_KEYS.portalAmber, WG_ASSETS.portals.amber);
    this.load.image(WG_KEYS.propMushroom, WG_ASSETS.props.mushroom);
    this.load.image(WG_KEYS.propFlower, WG_ASSETS.props.flower);
    this.load.image(WG_KEYS.propCrystal, WG_ASSETS.props.crystal);

    // Whispering Grove — trees, extra props, monsters, fx, near-foreground layer
    this.load.image(WG_KEYS.bgNearForeground, WG_ASSETS.backgrounds.nearForeground);
    this.load.image(WG_KEYS.treeHollow, WG_ASSETS.trees.hollow);
    this.load.image(WG_KEYS.treeLeafy, WG_ASSETS.trees.leafy);
    this.load.image(WG_KEYS.treeStump, WG_ASSETS.trees.stump);
    this.load.image(WG_KEYS.propLog, WG_ASSETS.props.log);
    this.load.image(WG_KEYS.propBush, WG_ASSETS.props.bush);
    this.load.image(WG_KEYS.propFern, WG_ASSETS.props.fern);
    this.load.image(WG_KEYS.propRock, WG_ASSETS.props.rock);
    this.load.image(WG_KEYS.propLantern, WG_ASSETS.props.lantern);
    this.load.image(WG_KEYS.propSign, WG_ASSETS.props.sign);
    this.load.image(WG_KEYS.monSlime, WG_ASSETS.monsters.slime);
    this.load.image(WG_KEYS.monMushroom, WG_ASSETS.monsters.mushroom);
    this.load.image(WG_KEYS.monBoar, WG_ASSETS.monsters.boar);
    this.load.image(WG_KEYS.monWisp, WG_ASSETS.monsters.wisp);
    this.load.image(WG_KEYS.monGolem, WG_ASSETS.monsters.golem);
    this.load.image(WG_KEYS.fxButterfly, WG_ASSETS.fx.butterfly);
    this.load.image(WG_KEYS.fxLeaf, WG_ASSETS.fx.leaf);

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
    const data = this.registry.get('initData') || { avatar: {}, progress: {} };
    this.scene.start('Town', data);
  }

  _defineAnims() {
    if (this.anims.exists('player-idle')) return;
    this.anims.create({ key: 'player-idle', frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: 3 }),  frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'player-run',  frames: this.anims.generateFrameNumbers('player_run',  { start: 0, end: 7 }),  frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'player-jump', frames: this.anims.generateFrameNumbers('player_jump', { start: 0, end: 14 }), frameRate: 20, repeat: 0 });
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