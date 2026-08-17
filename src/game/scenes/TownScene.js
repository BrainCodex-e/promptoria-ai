import Phaser from 'phaser';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';

// Central HUB — a clean Machine World screen where the player stands before
// entering Mission 1. The uploaded 16:9 artwork is the entire environment; only
// an invisible ground collider, one player, and one mission entrance are
// layered on top. No placeholder sky/hills/tiles/signs/NPCs/collectibles.
const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 600;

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
    this.cameras.main.setZoom(1.0);
    this.cameras.main.setRoundPixels(true);
    this.facing = 1;
    this.registry.set('activeScene', 'Town');

    this._buildBackground();
    this._buildGround();
    this._buildMissionPortal();
    this._buildPlayer();

    this.physics.add.collider(this.player, this.platforms);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,S,SPACE');
    this.input.keyboard.on('keydown-E', () => this._tryEnterMission());
    this.input.keyboard.on('keydown-S', () => this._swing());
    this.input.keyboard.on('keydown-Q', () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I', () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M', () => gameEvents.emit('openMap'));
    this.input.keyboard.on('keydown-J', () => gameEvents.emit('openJournal'));

    // Follow the player horizontally only; vertical is clamped by bounds so the
    // background's foreground ground stays aligned with the invisible collider.
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 0);
    this.events.on('resume', () => { input.left = input.right = input.jump = false; });
  }

  // ─── World building ───────────────────────────────────────────────────────

  // Full-screen Machine World artwork — fixed to the viewport (scrollFactor 0)
  // so it stays visually stable behind gameplay. "cover" sizing fills the
  // viewport without stretching or tiling.
  _buildBackground() {
    const cam = this.cameras.main;
    const img = this.add.image(cam.width / 2, cam.height / 2, 'machine_bg')
      .setScrollFactor(0).setDepth(-30);
    const scale = Math.max(cam.width / img.width, cam.height / img.height);
    img.setDisplaySize(img.width * scale, img.height * scale);
  }

  // Invisible ground collider only — the artwork already shows the terrain.
  _buildGround() {
    this.platforms = this.physics.add.staticGroup();
    const body = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
      .setDisplaySize(WORLD_W, 128).refreshBody();
    this.platforms.add(body);
  }

  // ONE compact mission entrance — a small glowing cyan rune integrated with
  // the Machine World style (not a giant placeholder portal).
  _buildMissionPortal() {
    const x = 1200, y = GROUND_Y, cy = y - 54;
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(0x0a2a4a, 0.9); g.fillCircle(x, cy, 32);
    g.fillStyle(0x00f2ff, 0.85); g.fillCircle(x, cy, 22);
    g.fillStyle(0xeaf6ff, 0.9); g.fillCircle(x, cy, 10);
    g.lineStyle(2, 0x00f2ff, 1); g.strokeCircle(x, cy, 32);
    // Ground glow line
    const glow = this.add.graphics().setDepth(19);
    glow.fillStyle(0x00f2ff, 0.25); glow.fillEllipse(x, y - 4, 90, 14);
    if (!this.reducedMotion) {
      this.tweens.add({ targets: g, alpha: { from: 1, to: 0.65 }, duration: 900, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: g, scale: { from: 1, to: 1.08 }, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: glow, alpha: { from: 0.25, to: 0.5 }, duration: 900, yoyo: true, repeat: -1 });
    }
    // Compact mission label
    this.add.text(x, y - 116, 'משימה 1', { fontSize: '15px', fontFamily: 'Arial', color: '#ff9d00', stroke: '#0b1026', strokeThickness: 4 }).setOrigin(0.5).setDepth(21);
    this.add.text(x, y - 96, 'נגיעות המערכת', { fontSize: '13px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(21);
    // Floating "press E" prompt — hidden until the player approaches
    this.prompt = this.add.text(x, y - 150, 'לחצו E לכניסה', { fontSize: '13px', fontFamily: 'Arial', color: '#fde68a', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(22).setAlpha(0);
    this.mission = { x, y };
  }

  _buildPlayer() {
    // Single hero, ~17% from the left, standing on the invisible ground.
    this.player = this.physics.add.sprite(300, GROUND_Y, 'player_idle')
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setBounce(0).setDepth(30);
    this.player.body.setSize(28, 64).setOffset(18, 16);
    this.player.play('player-idle');
    this.dustSprite = this.add.sprite(this.player.x, this.player.y, 'fx_walk_dust')
      .setScale(2).setDepth(29).setAlpha(0);
  }

  // ─── Update loop ──────────────────────────────────────────────────────────

  update() {
    if (!this.player) return;
    const left = input.left || this.cursors.left.isDown || this.keys.A.isDown;
    const right = input.right || this.cursors.right.isDown || this.keys.D.isDown;
    const jumpHeld = input.jump || this.cursors.space.isDown || this.keys.SPACE.isDown;
    const jumpPressed = jumpHeld && !this._jumpHeld;
    this._jumpHeld = jumpHeld;
    const onGround = this.player.body.blocked.down;

    if (left && !right) { this.player.setVelocityX(-180); this.player.flipX = true; this.facing = -1; }
    else if (right && !left) { this.player.setVelocityX(180); this.player.flipX = false; this.facing = 1; }
    else { this.player.setVelocityX(0); }

    if (jumpPressed && onGround) { this.player.setVelocityY(-540); this._playBlip(520); }

    let next = 'player-idle';
    if (!onGround) next = 'player-jump';
    else if (Math.abs(this.player.body.velocity.x) > 5) next = 'player-run';
    if (this.player.anims.currentAnim?.key !== next) {
      this.player.anims.play(next, true);
      this._syncBodyOffset();
    }

    if (onGround && left !== right) {
      this.dustSprite.setPosition(this.player.x, this.player.y);
      this.dustSprite.setAlpha(0.8).play('dust', true);
    } else this.dustSprite.setAlpha(0);

    // Mission-entrance proximity → show the E prompt + notify the HUD.
    const nearMission = this.mission && Math.abs(this.mission.x - this.player.x) < 90;
    if (nearMission !== this._lastMission) {
      this._lastMission = nearMission;
      if (this.prompt) this.prompt.setAlpha(nearMission ? 1 : 0);
      gameEvents.emit('nearby', { npc: nearMission ? 'pixel' : null, portal: null, locked: false });
    }

    if (input.interact) { this._tryEnterMission(); input.interact = false; }
    if (input.swing) { this._swing(); input.swing = false; }

    this._pt = (this._pt || 0) + 1;
    if (this._pt % 15 === 0) gameEvents.emit('player', { x: this.player.x });
  }

  _syncBodyOffset() {
    const f = this.player.frame;
    if (!f) return;
    this.player.body.setOffset((f.realWidth - 28) / 2, f.realHeight - 64);
  }

  // E near the mission entrance → enter Mission 1. The Region scene plays the
  // drop-in intro and opens the educational briefing before any combat.
  _tryEnterMission() {
    if (!this._lastMission) return;
    this._playBlip(440);
    this.scene.start('Region', { regionId: 'machines', avatar: this.avatar, progress: this.progress });
  }

  // J/S slash is available but never required in the hub; non-blocking.
  _swing() {
    if (this._swinging) return;
    this._swinging = true;
    this._playBlip(280);
    const cx = this.player.x + this.facing * 34, cy = this.player.y - 44;
    const fx = this.add.graphics().setDepth(40);
    fx.lineStyle(5, 0x06b6d4, 1);
    fx.beginPath();
    fx.arc(cx, cy, 30, this.facing > 0 ? -0.9 : Math.PI - 0.9, this.facing > 0 ? 0.9 : Math.PI + 0.9, false);
    fx.strokePath();
    this.tweens.add({ targets: fx, alpha: { from: 1, to: 0 }, duration: 250, onComplete: () => fx.destroy() });
    this.tweens.add({ targets: this.player, angle: { from: 0, to: this.facing * -15 }, duration: 90, yoyo: true, ease: 'Quad.out', onComplete: () => { this.player.setAngle(0); this._swinging = false; } });
  }

  // No-op — the hub has no region portals to update; kept for PhaserGame compat.
  updatePortalStates() {}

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
  }
}