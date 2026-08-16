import Phaser from 'phaser';
import { regions, scrolls, finalRegion } from '@/lib/gameData';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';

const WORLD_W = 3900, WORLD_H = 720, GROUND_Y = 580;

// NPC sprite assignment cycling through the 3 available creature sheets
const NPC_SPRITES = ['creature_snail', 'creature_bee', 'npc_boar'];

export default class TownScene extends Phaser.Scene {
  constructor() { super('Town'); }

  init(data) {
    this.avatar = data.avatar;
    this.progress = data.progress || {};
    this.muted = false;
    this.reducedMotion = false;
  }

  create() {
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setZoom(1.3);
    this.unlocked = this.progress.completed || [];
    this.facing = 1;

    this._defineAnims();
    this._buildBackground();
    this._buildGround();
    this._buildDecor();
    this._buildScrolls();
    this._buildPortals();
    this._buildNPCs();
    this._buildPlayer();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.scrollGroup, this._collectScroll, null, this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,SPACE');
    this.input.keyboard.on('keydown-E',   () => this._tryInteract());
    this.input.keyboard.on('keydown-UP',  () => this._tryPortal());
    this.input.keyboard.on('keydown-Q',   () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I',   () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M',   () => gameEvents.emit('openMap'));

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 40);
    this._updatePortalStates();
    this.events.on('resume', () => { input.left = input.right = input.jump = false; });
  }

  // ─── Animation definitions ───────────────────────────────────────────────

  _defineAnims() {
    // Player
    this.anims.create({ key: 'idle', frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: 3 }), frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('player_run',  { start: 0, end: 7 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'jump', frames: this.anims.generateFrameNumbers('player_jump', { start: 0, end: 14 }), frameRate: 20, repeat: 0 });

    // NPC creatures
    this.anims.create({ key: 'snail_walk', frames: this.anims.generateFrameNumbers('creature_snail', { start: 0, end: 7 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'bee_fly',    frames: this.anims.generateFrameNumbers('creature_bee',   { start: 0, end: 3 }), frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'boar_idle',  frames: this.anims.generateFrameNumbers('npc_boar',       { start: 0, end: 5 }), frameRate: 6, repeat: -1 });

    // FX
    this.anims.create({ key: 'shine',      frames: this.anims.generateFrameNumbers('fx_shine',       { start: 0, end: 4 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'exclaim',    frames: this.anims.generateFrameNumbers('fx_exclamation', { start: 0, end: 6 }), frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'dust',       frames: this.anims.generateFrameNumbers('fx_walk_dust',   { start: 0, end: 7 }), frameRate: 12, repeat: -1 });
    this.anims.create({ key: 'gem_spin',   frames: this.anims.generateFrameNumbers('item_gem',       { start: 0, end: 4 }), frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'key_spin',   frames: this.anims.generateFrameNumbers('item_key',       { start: 0, end: 4 }), frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'chest_open', frames: this.anims.generateFrameNumbers('item_chest',     { start: 0, end: 3 }), frameRate: 6,  repeat: 0 });
  }

  // ─── World building ───────────────────────────────────────────────────────

  _buildBackground() {
    // Far background — tiled across world width, scroll factor 0.1
    const bgW = 480, bgH = 272;
    for (let i = 0; i <= Math.ceil(WORLD_W / bgW); i++) {
      this.add.image(i * bgW, WORLD_H - bgH, 'worldBackground')
        .setOrigin(0, 0).setScrollFactor(0.1).setDepth(0);
    }
    // Mid-ground tree silhouette — tiled, scroll factor 0.35
    const tbW = 896, tbH = 256;
    for (let i = 0; i <= Math.ceil(WORLD_W / tbW); i++) {
      this.add.image(i * tbW, WORLD_H - tbH, 'treesBackground')
        .setOrigin(0, 0).setScrollFactor(0.35).setDepth(1);
    }
  }

  _buildGround() {
    this.platforms = this.physics.add.staticGroup();

    // Draw ground strip using world-tiles atlas (crop top-left 16×16 grass tile, tile it)
    // Use a tileSprite with the full worldTiles image, cropped by setFrame approach.
    // We'll just render the worldTiles image repeating as a tileSprite.
    const groundStrip = this.add.tileSprite(0, GROUND_Y, WORLD_W, 128, 'worldTiles')
      .setOrigin(0, 0).setDepth(3);

    // Invisible physics body for ground collision
    const g = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
      .setDisplaySize(WORLD_W, 128).refreshBody();
    this.platforms.add(g);
  }

  _addPlatform(x, y, w) {
    // Platform shelf using world-tiles
    this.add.tileSprite(x, y, w, 32, 'worldTiles').setOrigin(0, 0).setDepth(4);
    const body = this.physics.add.staticImage(x + w / 2, y + 16, 'pixel')
      .setDisplaySize(w, 32).refreshBody();
    this.platforms.add(body);
  }

  _buildDecor() {
    // Buildings (world-buildings atlas) — place at fixed X positions
    const bldgXs = [120, 880, 1860, 2760, 3560];
    bldgXs.forEach(x => {
      this.add.image(x, GROUND_Y, 'worldBuildings')
        .setOrigin(0.5, 1).setScale(2).setDepth(5);
    });

    // Trees (world-tree-assets atlas)
    [60, 360, 640, 1180, 1660, 2140, 2620, 3100, 3300, 3660].forEach(x => {
      this.add.image(x, GROUND_Y, 'worldTreeAssets')
        .setOrigin(0.5, 1).setScale(1.8).setDepth(6);
    });

    // Rock props (world-rock-props atlas)
    [200, 760, 1340, 2080, 2560, 3220].forEach(x => {
      this.add.image(x, GROUND_Y, 'worldRockProps')
        .setOrigin(0.5, 1).setScale(1.4).setDepth(6);
    });

    // Signs
    [300, 980, 1740, 2480, 3180].forEach(x => {
      this.add.image(x, GROUND_Y - 20, 'propSign')
        .setOrigin(0.5, 1).setScale(3).setDepth(6);
    });

    // Region lanterns replaced by signs
    regions.forEach(r => {
      this.add.image(r.x + 20,  GROUND_Y - 20, 'propSign').setOrigin(0.5, 1).setScale(2.5).setDepth(7);
      this.add.image(r.x + 120, GROUND_Y - 20, 'propSign').setOrigin(0.5, 1).setScale(2.5).setDepth(7);
    });
  }

  _buildScrolls() {
    this.scrollGroup = this.physics.add.group();
    const collected = this.progress.scrolls || [];
    scrolls.forEach((s, i) => {
      if (collected.includes(s.id)) return;
      const py = GROUND_Y - 120 + (i % 2) * 40;
      this._addPlatform(s.x - 50, py + 40, 120);
      const sp = this.physics.add.sprite(s.x, py, 'item_gem').setScale(3).setDepth(9);
      sp.body.setAllowGravity(false);
      sp.body.setImmovable(true);
      sp.setData('id', s.id);
      sp.setData('text', s.text);
      sp.play('gem_spin');
      this.scrollGroup.add(sp);
    });
  }

  _buildPortals() {
    this.portalList = [];
    const allRegions = [...regions, finalRegion];
    allRegions.forEach(r => {
      const x = r.x + 70, y = GROUND_Y - 64;
      // Portal door from atlas
      const door = this.add.image(x, y, 'portalAtlas')
        .setOrigin(0.5, 1).setScale(2.5).setDepth(7).setTint(0x64748b);
      // Shine overlay
      const shine = this.add.sprite(x, y - 30, 'fx_shine')
        .setScale(3).setDepth(8).setAlpha(0);
      this.portalList.push({ id: r.id, x, y, door, shine, open: false });
    });
  }

  _buildNPCs() {
    this.npcList = [];
    const allRegions = [...regions, finalRegion];
    allRegions.forEach((r, idx) => {
      const spriteKey = NPC_SPRITES[idx % NPC_SPRITES.length];
      const animKey   = ['snail_walk', 'bee_fly', 'boar_idle'][idx % 3];
      const isFly     = spriteKey === 'creature_bee';
      const groundOff = isFly ? 120 : 0;

      const sp = this.add.sprite(r.x, GROUND_Y - groundOff, spriteKey)
        .setOrigin(0.5, 1).setScale(3).setDepth(10);
      sp.play(animKey);

      // Exclamation FX above NPC
      const icon = this.add.sprite(r.x, GROUND_Y - groundOff - 100, 'fx_exclamation')
        .setScale(2.5).setDepth(14);
      icon.play('exclaim');

      this.add.text(r.x, GROUND_Y - groundOff - 124, r.npc, {
        fontSize: '14px', fontFamily: 'Arial', color: '#fde68a',
        stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);

      if (!this.reducedMotion) {
        this.tweens.add({ targets: sp, y: sp.y - 5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.npcList.push({ id: r.id, npcKey: r.npcKey, x: r.x, y: GROUND_Y, icon });
    });
  }

  _buildPlayer() {
    // Player spawn — origin (0.5, 1) so feet sit on ground
    this.player = this.physics.add.sprite(220, GROUND_Y, 'player_idle')
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setBounce(0.05).setDepth(12);
    // Physics body — slim torso/feet rectangle
    this.player.body.setSize(28, 64).setOffset(18, 16);
    this.player.play('idle');

    this.playerName = this.add.text(this.player.x, this.player.y - 140,
      this.progress.nickname || 'הרפתקן/ית',
      { fontSize: '16px', fontFamily: 'Arial', color: '#ffffff', stroke: '#2d1b4e', strokeThickness: 4 }
    ).setOrigin(0.5).setDepth(20);

    // Walk-dust emitter
    this.dustSprite = this.add.sprite(this.player.x, this.player.y, 'fx_walk_dust')
      .setScale(2).setDepth(11).setAlpha(0);
  }

  // ─── Update loop ──────────────────────────────────────────────────────────

  update() {
    if (!this.player) return;
    const left  = input.left  || this.cursors.left.isDown  || this.keys.A.isDown;
    const right = input.right || this.cursors.right.isDown || this.keys.D.isDown;
    const jump  = input.jump  || this.cursors.space.isDown  || this.keys.SPACE.isDown;
    const onGround = this.player.body.blocked.down;

    if (left && !right)       { this.player.setVelocityX(-180); this.player.flipX = true;  this.facing = -1; }
    else if (right && !left)  { this.player.setVelocityX(180);  this.player.flipX = false; this.facing = 1; }
    else                      { this.player.setVelocityX(0); }

    if (jump && onGround) { this.player.setVelocityY(-540); this._playBlip(520); }

    if (!onGround) {
      this.player.anims.play('jump', true);
    } else if (left !== right) {
      this.player.anims.play('walk', true);
      // Walk dust
      this.dustSprite.setPosition(this.player.x, this.player.y);
      this.dustSprite.setAlpha(0.8).play('dust', true);
    } else {
      this.player.anims.play('idle', true);
      this.dustSprite.setAlpha(0);
    }

    // Update name label
    this.playerName.x = this.player.x;
    this.playerName.y = this.player.y - 140;

    // Portal tint updates
    this.portalList.forEach(p => {
      if (p.open) {
        p.door.setTint(p.id === 'final' ? 0xfacc15 : 0xa855f7);
        if (!p.shine.anims.isPlaying) p.shine.play('shine');
        p.shine.setAlpha(0.9);
      } else {
        p.door.setTint(0x64748b);
        p.shine.setAlpha(0);
      }
    });

    // Proximity detection
    let nearNPC = null, nearPortal = null, bestN = 80, bestP = 80;
    this.npcList.forEach(n => {
      const d = Math.abs(n.x - this.player.x);
      if (d < bestN && Math.abs(n.y - this.player.y) < 200) { bestN = d; nearNPC = n; }
    });
    this.portalList.forEach(p => {
      const d = Math.abs(p.x - this.player.x);
      if (d < bestP && Math.abs(p.y - this.player.y) < 200) { bestP = d; nearPortal = p; }
    });

    if (nearNPC !== this._lastNPC || nearPortal !== this._lastPortal) {
      this._lastNPC = nearNPC; this._lastPortal = nearPortal;
      const finalOpen = this.unlocked.length === regions.length;
      gameEvents.emit('nearby', {
        npc: nearNPC ? nearNPC.npcKey : null,
        portal: nearPortal ? nearPortal.id : null,
        locked: nearPortal ? !(nearPortal.id === 'final' ? finalOpen : this.unlocked.includes(nearPortal.id)) : false,
      });
    }

    if (input.interact) { this._tryInteract(); input.interact = false; }
    if (input.up)       { this._tryPortal();   input.up = false; }

    this._pt = (this._pt || 0) + 1;
    if (this._pt % 15 === 0) gameEvents.emit('player', { x: this.player.x });
  }

  // ─── Interaction helpers ──────────────────────────────────────────────────

  _tryInteract() {
    if (this._lastNPC) { this._playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey, id: this._lastNPC.id }); }
  }

  _tryPortal() {
    const p = this._lastPortal;
    if (!p) return;
    const open = p.id === 'final' ? this.unlocked.length === regions.length : this.unlocked.includes(p.id);
    if (open) { this._playBlip(440); gameEvents.emit('portal', { id: p.id }); }
    else gameEvents.emit('locked', { id: p.id });
  }

  _collectScroll(player, scroll) {
    const id = scroll.getData('id');
    gameEvents.emit('collect', { id, text: scroll.getData('text') });
    scroll.destroy();
    this._playBlip(660);
  }

  updatePortalStates() {
    this.unlocked = (this.progress && this.progress.completed) || [];
    this._updatePortalStates();
  }

  _updatePortalStates() {
    this.unlocked = (this.progress && this.progress.completed) || [];
    if (this.portalList) {
      this.portalList.forEach(p => {
        p.open = p.id === 'final' ? this.unlocked.length === regions.length : this.unlocked.includes(p.id);
      });
    }
    if (this.npcList) {
      this.npcList.forEach(n => {
        const done = this.unlocked.includes(n.id);
        if (n.icon) {
          // Icon is now an animated sprite — just scale it to signal done state
          n.icon.setAlpha(done ? 0.3 : 1);
        }
      });
    }
  }

  _playBlip(freq) {
    if (this.muted) return;
    try {
      const ac = this._ac || (this._ac = new (window.AudioContext || window.webkitAudioContext)());
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = freq; o.type = 'square'; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.06, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
      o.start(); o.stop(ac.currentTime + 0.12);
    } catch (e) {}
    gameEvents.emit('subtitle', freq >= 600 ? 'צליל איסוף' : freq >= 500 ? 'צליל קפיצה' : 'צליל אינטראקציה');
  }
}