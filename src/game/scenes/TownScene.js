import Phaser from 'phaser';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';
import { buildMachineHub, buildMachinePortal } from '../machineHub';
import { STAGES, stageStatus } from '@/lib/stages';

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
    buildMachineHub(this);
    this._buildGround();
    this._buildPortals();
    this._buildPlayer();

    this.physics.add.collider(this.player, this.platforms);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,S,SPACE');
    // Reset shared input flags so stale key holds from the mission don't carry
    // over and cause the player to drift/move on hub load.
    input.left = input.right = input.jump = input.interact = input.up = input.swing = false;
    this.input.keyboard.on('keydown-E', () => this._tryEnterMission());
    this.input.keyboard.on('keydown-S', () => this._swing());
    this.input.keyboard.on('keydown-J', () => this._swing());
    this.input.keyboard.on('keydown-Q', () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I', () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M', () => gameEvents.emit('openMap'));

    // START MISSION (from the hub briefing modal) → swap to the Region scene
    // for the chosen stage. The stageId is carried on the missionStart event.
    this._missionStart = gameEvents.on('missionStart', (d) => {
      this._playBlip(440);
      this.scene.start('Region', { regionId: d.stageId, avatar: this.avatar, progress: this.progress });
    });
    this.events.on('shutdown', () => { if (this._missionStart) this._missionStart(); });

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

  // Four stage portals in a row. Each renders in the state derived from the
  // player's completed stages; updatePortalStates() refreshes them when
  // progress changes (called by PhaserGame on progress prop change).
  _buildPortals() {
    const completed = (this.progress && this.progress.completed) || [];
    this.portals = STAGES.map(st => {
      const state = stageStatus(completed, st.id);
      return buildMachinePortal(this, st.portalX, GROUND_Y, st, state, st.color);
    });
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

    // Stage-portal proximity → show the E prompt (or "locked") for the nearest
    // portal and notify the HUD. Only one portal is "near" at a time.
    let nearPortal = null;
    for (const p of (this.portals || [])) {
      if (Math.abs(p.x - this.player.x) < 90) { nearPortal = p; break; }
    }
    if (nearPortal !== this._lastPortal) {
      this._lastPortal = nearPortal;
      (this.portals || []).forEach(p => { p.prompt.setAlpha(0); p.prompt._kept = false; });
      if (nearPortal) {
        const st = stageStatus((this.progress && this.progress.completed) || [], nearPortal.stage.id);
        if (st === 'locked') { nearPortal.lockNote.setAlpha(1); }
        else { nearPortal.prompt.setAlpha(1); nearPortal.prompt._kept = true; }
      }
      gameEvents.emit('nearby', { npc: nearPortal ? nearPortal.stage.id : null, portal: null, locked: false });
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

  // E near a stage portal → open the pre-mission briefing modal (React) for
  // that stage. Locked portals show a toast instead. The actual scene swap
  // happens only after the player confirms START (missionStart event).
  _tryEnterMission() {
    if (!this._lastPortal) return;
    const st = stageStatus((this.progress && this.progress.completed) || [], this._lastPortal.stage.id);
    if (st === 'locked') { this._playBlip(180); gameEvents.emit('locked', { id: this._lastPortal.stage.id }); return; }
    this._playBlip(440);
    gameEvents.emit('missionBriefing', { stageId: this._lastPortal.stage.id });
  }

  // J/S slash — a visible animated sword swing. A bright crescent sweeps from
  // top to bottom in the facing direction, with a white core flash and a
  // player tilt. The swing lock is always released by a timer (320ms) so it
  // can never freeze controls.
  _swing() {
    if (this._swinging) return;
    this._swinging = true;
    this._playBlip(280);
    const dir = this.facing;
    const cx = this.player.x + dir * 30, cy = this.player.y - 44;
    const a0 = dir > 0 ? -1.25 : Math.PI + 1.25;
    const a1 = dir > 0 ? 1.25 : Math.PI - 1.25;

    // The slash graphic is re-drawn each frame along an arc to simulate a
    // sweeping blade (a static arc that just fades looks lifeless).
    const fx = this.add.graphics().setDepth(40);
    const sweep = { t: 0 };
    this.tweens.add({
      targets: sweep, t: 1, duration: 260, ease: 'Quad.out',
      onUpdate: () => {
        fx.clear();
        const cur = Phaser.Math.Linear(a0, a1, sweep.t);
        const span = 1.1;
        // outer glow
        fx.lineStyle(14, 0x06b6d4, 0.18);
        fx.beginPath(); fx.arc(cx, cy, 42, cur - span, cur + span, false); fx.strokePath();
        // bright blade
        fx.lineStyle(8, 0x22d3ee, 0.85);
        fx.beginPath(); fx.arc(cx, cy, 40, cur - span, cur + span, false); fx.strokePath();
        // white core
        fx.lineStyle(4, 0xffffff, 0.95);
        fx.beginPath(); fx.arc(cx, cy, 40, cur - span * 0.6, cur + span * 0.6, false); fx.strokePath();
      },
      onComplete: () => fx.destroy(),
    });
    this.tweens.add({ targets: this.player, angle: { from: 0, to: dir * -18 }, duration: 110, yoyo: true, ease: 'Quad.out' });
    this.time.delayedCall(320, () => { if (this.player) this.player.setAngle(0); this._swinging = false; });
  }

  // Refresh portal visuals when progress changes (PhaserGame calls this).
  updatePortalStates() {
    if (!this.portals) return;
    const completed = (this.progress && this.progress.completed) || [];
    this.portals.forEach(p => p.setState(stageStatus(completed, p.stage.id)));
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
  }
}