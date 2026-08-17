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
    this.cameras.main.setRoundPixels(true);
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
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,S,SPACE');
    this.input.keyboard.on('keydown-E',   () => this._tryInteract());
    this.input.keyboard.on('keydown-UP',  () => this._tryPortal());
    this.input.keyboard.on('keydown-S',   () => this._swing());
    this.input.keyboard.on('keydown-Q',   () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I',   () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M',   () => gameEvents.emit('openMap'));

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 40);
    this._updatePortalStates();
    this.events.on('resume', () => { input.left = input.right = input.jump = false; });
  }

  // ─── Animation definitions ───────────────────────────────────────────────

  _defineAnims() {
    // Player — created once in create(); keys are player-idle / player-run / player-jump
    this.anims.create({ key: 'player-idle', frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: 3 }),  frameRate: 8,  repeat: -1 });
    this.anims.create({ key: 'player-run',  frames: this.anims.generateFrameNumbers('player_run',  { start: 0, end: 7 }),  frameRate: 10, repeat: -1 });
    this.anims.create({ key: 'player-jump', frames: this.anims.generateFrameNumbers('player_jump', { start: 0, end: 14 }), frameRate: 20, repeat: 0 });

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
    // Sky gradient covering the full world — drawn with graphics so there is
    // no dependency on an external image (which was rendering as a missing-
    // texture checkerboard) and no white void anywhere on the map.
    const sky = this.add.graphics();
    sky.fillStyle(0x7dd3fc, 1);
    sky.fillRect(0, 0, WORLD_W, WORLD_H);
    sky.setDepth(-2);

    // Distant rolling hills for depth
    const hills = this.add.graphics();
    hills.fillStyle(0x86efac, 1);
    for (let i = -200; i < WORLD_W + 400; i += 240) {
      hills.fillCircle(i, GROUND_Y + 20, 160);
    }
    hills.setDepth(-1);

    // Solid dirt below the grass platform line so the ground never shows a gap
    const dirt = this.add.graphics();
    dirt.fillStyle(0x5b3a1e, 1);
    dirt.fillRect(0, GROUND_Y + 48, WORLD_W, WORLD_H - GROUND_Y - 48);
    dirt.setDepth(1);
  }

  _buildGround() {
    this.platforms = this.physics.add.staticGroup();

    // Tile the 'grass-platform' frame (80×48) across the ground — no stretching,
    // integer-scale repetition only.
    const frameW = 80;
    for (let x = 0; x < WORLD_W; x += frameW) {
      this.add.image(x, GROUND_Y, 'worldTiles', 'grass-platform')
        .setOrigin(0, 0).setDepth(3);
    }

    // Invisible physics body for ground collision
    const g = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
      .setDisplaySize(WORLD_W, 128).refreshBody();
    this.platforms.add(g);
  }

  _addPlatform(x, y, w) {
    // Floating platform built from repeated 'grass-platform' frames (80×48 each).
    const frameW = 80;
    const count = Math.max(1, Math.ceil(w / frameW));
    for (let i = 0; i < count; i++) {
      this.add.image(x + i * frameW, y, 'worldTiles', 'grass-platform')
        .setOrigin(0, 0).setDepth(4);
    }
    const body = this.physics.add.staticImage(x + (count * frameW) / 2, y + 16, 'pixel')
      .setDisplaySize(count * frameW, 32).refreshBody();
    this.platforms.add(body);
  }

  _buildDecor() {
    // Buildings, tree atlas and rock atlas artwork hidden until individual crop
    // rectangles are selected. Only standalone prop signs remain.
    [300, 980, 1740, 2480, 3180].forEach(x => {
      this.add.image(x, GROUND_Y - 20, 'propSign')
        .setOrigin(0.5, 1).setScale(3).setDepth(6);
    });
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
      const portal = this._drawPortal(x, y);
      const shine = this.add.sprite(x, y - 30, 'fx_shine')
        .setScale(3).setDepth(9).setAlpha(0);
      this.add.text(x, y - 150, r.name, {
        fontSize: '13px', fontFamily: 'Arial', color: '#fde68a',
        stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      this.portalList.push({ id: r.id, x, y, portal, shine, open: false });
    });
  }

  // Portal drawn entirely with graphics — no image dependency, so there is no
  // risk of a baked-in checkerboard background showing through.
  _drawPortal(x, y) {
    const g = this.add.graphics().setDepth(8);
    const w = 80, h = 120;
    g.fillStyle(0x4a3a6e, 1);
    g.fillRoundedRect(x - w / 2, y - h, w, h, 14);
    g.fillStyle(0x1a1030, 1);
    g.fillRoundedRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16, 10);
    g.fillStyle(0x7c3aed, 0.9);
    g.fillEllipse(x, y - h / 2, w - 24, h - 28);
    g.fillStyle(0x06b6d4, 0.85);
    g.fillEllipse(x, y - h / 2, (w - 24) * 0.5, (h - 28) * 0.5);
    g.lineStyle(3, 0xfde68a, 1);
    g.strokeRoundedRect(x - w / 2, y - h, w, h, 14);
    return g;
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
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setBounce(0).setDepth(12);
    // Physics body — slim torso/feet rectangle
    this.player.body.setSize(28, 64).setOffset(18, 16);
    this.player.play('player-idle');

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
    const jumpHeld = input.jump || this.cursors.space.isDown || this.keys.SPACE.isDown;
    const jumpPressed = jumpHeld && !this._jumpHeld;
    this._jumpHeld = jumpHeld;
    const onGround = this.player.body.blocked.down;

    if (left && !right)       { this.player.setVelocityX(-180); this.player.flipX = true;  this.facing = -1; }
    else if (right && !left)  { this.player.setVelocityX(180);  this.player.flipX = false; this.facing = 1; }
    else                      { this.player.setVelocityX(0); }

    if (jumpPressed && onGround) { this.player.setVelocityY(-540); this._playBlip(520); }

    // Single animation-state controller — only switch anim when the key changes,
    // so non-repeating anims (player-jump) are never restarted mid-flight (flicker fix).
    let nextAnimation;
    if (!onGround) nextAnimation = 'player-jump';
    else if (Math.abs(this.player.body.velocity.x) > 5) nextAnimation = 'player-run';
    else nextAnimation = 'player-idle';
    if (this.player.anims.currentAnim?.key !== nextAnimation) {
      this.player.anims.play(nextAnimation, true);
      this._syncBodyOffset();
    }

    // Walk-dust effect only while running on the ground
    if (onGround && left !== right) {
      this.dustSprite.setPosition(this.player.x, this.player.y);
      this.dustSprite.setAlpha(0.8).play('dust', true);
    } else {
      this.dustSprite.setAlpha(0);
    }

    // Update name label
    this.playerName.x = this.player.x;
    this.playerName.y = this.player.y - 140;

    // Portal shine updates (door atlas hidden)
    this.portalList.forEach(p => {
      if (p.open) {
        if (!p.shine.anims.isPlaying) p.shine.play('shine');
        p.shine.setAlpha(0.9);
      } else {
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
        locked: nearPortal ? (nearPortal.id === 'final' ? !finalOpen : false) : false,
      });
    }

    if (input.interact) { this._tryInteract(); input.interact = false; }
    if (input.up)       { this._tryPortal();   input.up = false; }
    if (input.swing)    { this._swing();        input.swing = false; }

    this._pt = (this._pt || 0) + 1;
    if (this._pt % 15 === 0) gameEvents.emit('player', { x: this.player.x });
  }

  // Keep the physics body bottom-aligned & horizontally centered regardless of
  // the current animation frame size (idle/run = 80px tall, jump = 64px). Without
  // this, the shorter jump frame shifts the body downward, the collision resolver
  // shoves the player up, and the anim flips back to idle — an infinite idle hop.
  _syncBodyOffset() {
    const f = this.player.frame;
    if (!f) return;
    this.player.body.setOffset((f.realWidth - 28) / 2, f.realHeight - 64);
  }

  // ─── Interaction helpers ──────────────────────────────────────────────────

  _tryInteract() {
    if (this._lastNPC) { this._playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey, id: this._lastNPC.id }); }
  }

  _swing() {
    if (this._swinging) return;
    this._swinging = true;
    this._playBlip(280);
    const cx = this.player.x + this.facing * 34, cy = this.player.y - 44;
    const fx = this.add.graphics().setDepth(13);
    fx.lineStyle(5, 0x06b6d4, 1);
    fx.beginPath();
    fx.arc(cx, cy, 30, this.facing > 0 ? -0.9 : Math.PI - 0.9, this.facing > 0 ? 0.9 : Math.PI + 0.9, false);
    fx.strokePath();
    fx.lineStyle(3, 0xfde68a, 1);
    fx.beginPath();
    fx.arc(cx, cy, 22, this.facing > 0 ? -0.7 : Math.PI - 0.7, this.facing > 0 ? 0.7 : Math.PI + 0.7, false);
    fx.strokePath();
    this.tweens.add({
      targets: fx, alpha: { from: 1, to: 0 }, duration: 250,
      onComplete: () => fx.destroy()
    });
    this.tweens.add({
      targets: this.player, angle: { from: 0, to: this.facing * -15 }, duration: 90, yoyo: true, ease: 'Quad.out',
      onComplete: () => { this.player.setAngle(0); this._swinging = false; }
    });
  }

  _tryPortal() {
    const p = this._lastPortal;
    if (!p) return;
    // Region portals are always enterable (they launch the quest); only the
    // final tower stays locked until all seven stones are collected.
    const isFinal = p.id === 'final';
    const open = isFinal ? this.unlocked.length === regions.length : true;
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
        if (p.portal) {
          p.portal.setAlpha(p.open ? 1 : 0.55);
        }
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