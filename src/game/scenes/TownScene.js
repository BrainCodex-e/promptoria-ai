import Phaser from 'phaser';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';
import { buildMachinePortal } from '../machineHub';
import { FINAL_BOSS, STAGES, bossStatus, stageStatus } from '@/lib/stages';
import { createPlayer, facePlayer, playCharacterAttack, playPlayerState, setPlayerCrouching, syncPlayerVisuals } from '../playerCharacter';

// Central fantasy hub. Gameplay remains deliberately simple: one walkable
// path and four mission entrances, with licensed layered pixel art behind it.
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
    this._buildDecor();
    this._buildPortals();
    this._buildPlayer();

    this.physics.add.collider(this.player, this.platforms);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,S,SPACE');
    // Reset shared input flags so stale key holds from the mission don't carry
    // over and cause the player to drift/move on hub load.
    input.left = input.right = input.down = input.jump = input.interact = input.up = input.swing = false;
    this.input.keyboard.on('keydown-E', () => this._tryEnterMission());
    this.input.keyboard.on('keydown-S', () => this._swing());
    this.input.keyboard.on('keydown-J', () => this._swing());
    this.input.keyboard.on('keydown-Q', () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I', () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M', () => gameEvents.emit('openMap'));

    // START MISSION (from the hub briefing modal) → swap to the Region scene
    // for the chosen stage. The stageId is carried on the missionStart event.
    const offMissionStart = gameEvents.on('missionStart', (d) => {
      // Guard against a stale listener from a destroyed game (Phaser doesn't
      // always fire scene `shutdown` on game.destroy, so this listener can
      // outlive its SceneManager — calling scene.start then throws).
      if (!this.scene || !this.scene.manager) return;
      this._playBlip(440);
      this.scene.start('Region', { regionId: d.stageId, avatar: this.avatar, progress: this.progress });
    });
    this.events.once('shutdown', offMissionStart);
    this.events.once('destroy', offMissionStart);

    // Follow the player horizontally only; vertical is clamped by bounds so the
    // background's foreground ground stays aligned with the invisible collider.
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 0);
    this.events.on('resume', () => { input.left = input.right = input.down = input.jump = false; });
  }

  // ─── World building ───────────────────────────────────────────────────────

  _buildBackground() {
    const cam = this.cameras.main;
    this.add.rectangle(0, 0, cam.width, cam.height, 0xbfe7ef)
      .setOrigin(0).setScrollFactor(0).setDepth(-31);
    [
      ['town_bg_sky', -30],
      ['town_bg_mountains', -29],
      ['town_bg_castle', -28],
      ['town_bg_forestfar', -27],
      ['town_bg_forestmid', -26],
      ['town_bg_forestfront', -25],
    ].forEach(([key, depth]) => {
      const image = this.add.image(cam.width / 2, GROUND_Y, key)
        .setOrigin(0.5, 1).setScrollFactor(0).setDepth(depth);
      image.setScale(cam.width / image.width);
    });
  }

  _buildGround() {
    this.add.rectangle(WORLD_W / 2, GROUND_Y + 60, WORLD_W, 120, 0x211f1e).setDepth(9);
    this.add.tileSprite(WORLD_W / 2, GROUND_Y + 8, WORLD_W, 16, 'town_floor_tiles', 'town-ground')
      .setDepth(10);
    this.platforms = this.physics.add.staticGroup();
    const body = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
      .setDisplaySize(WORLD_W, 128).refreshBody();
    this.platforms.add(body);
  }

  _buildDecor() {
    [
      [80, 'town_tree_willow', 1.6],
      [520, 'town_tree_oak', 1.45],
      [940, 'town_tree_willow', 1.5],
      [1390, 'town_tree_oak', 1.55],
      [1760, 'town_tree_willow', 1.6],
    ].forEach(([x, key, scale]) => {
      this.add.image(x, GROUND_Y, key).setOrigin(0.5, 1).setScale(scale).setDepth(5);
    });
    this.add.image(500, GROUND_Y, 'town_tent').setOrigin(0.5, 1).setScale(1.5).setDepth(11);
    this.add.image(1370, GROUND_Y, 'town_tent').setOrigin(0.5, 1).setScale(1.5).setFlipX(true).setDepth(11);
  }

  // Stage portals. Each renders in the state derived from the
  // player's completed stages; updatePortalStates() refreshes them when
  // progress changes (called by PhaserGame on progress prop change).
  _buildPortals() {
    const completed = (this.progress && this.progress.completed) || [];
    this.portals = STAGES.map(st => {
      const state = stageStatus(completed, st.id);
      return buildMachinePortal(this, st.portalX, GROUND_Y, st, state, st.color);
    });
    if (bossStatus(completed, this.progress?.bossDone) !== 'locked') {
      this.portals.push(buildMachinePortal(this, 900, GROUND_Y, FINAL_BOSS, bossStatus(completed, this.progress?.bossDone), FINAL_BOSS.color));
    }
  }

  _buildPlayer() {
    this.player = createPlayer(this, 160, GROUND_Y, { avatar: this.avatar, scale: 2, depth: 30 });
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
    const crouching = (input.down || this.cursors.down.isDown) && onGround;

    setPlayerCrouching(this.player, crouching);
    if (crouching) this.player.setVelocityX(0);
    else if (left && !right) { this.player.setVelocityX(-180); facePlayer(this.player, -1); this.facing = -1; }
    else if (right && !left) { this.player.setVelocityX(180); facePlayer(this.player, 1); this.facing = 1; }
    else this.player.setVelocityX(0);

    if (jumpPressed && onGround && !crouching) { this.player.setVelocityY(-540); this._playBlip(520); }

    let next = 'idle';
    if (this.time.now < (this.player.attackUntil || 0)) next = 'attack';
    else if (!onGround) next = 'jump';
    else if (crouching) next = 'crouch';
    else if (Math.abs(this.player.body.velocity.x) > 5) next = 'run';
    playPlayerState(this.player, next);
    syncPlayerVisuals(this.player);

    if (onGround && !crouching && left !== right) {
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
        const st = this._portalState(nearPortal.stage.id);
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

  // E near a stage portal → open the pre-mission briefing modal (React) for
  // that stage. Locked portals show a toast instead. The actual scene swap
  // happens only after the player confirms START (missionStart event).
  _tryEnterMission() {
    if (!this._lastPortal) return;
    const st = this._portalState(this._lastPortal.stage.id);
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
    playCharacterAttack(this, this.player, this.facing);
    this.time.delayedCall(320, () => { if (this.player) this.player.setAngle(0); this._swinging = false; });
  }

  // Refresh portal visuals when progress changes (PhaserGame calls this).
  updatePortalStates() {
    if (!this.portals) return;
    const completed = (this.progress && this.progress.completed) || [];
    this.portals.forEach(p => p.setState(this._portalState(p.stage.id)));
  }

  _portalState(id) {
    const completed = this.progress?.completed || [];
    return id === 'boss' ? bossStatus(completed, this.progress?.bossDone) : stageStatus(completed, id);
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
