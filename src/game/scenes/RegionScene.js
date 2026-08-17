import Phaser from 'phaser';
import { regions, finalRegion } from '@/lib/gameData';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';
import { buildMachineBackground, buildMachineGround, buildMachinePlatforms, buildMachineNPC, buildMachinePortal, buildMachineTerminals, buildMachineEffects, buildMachineEnemies, updateMachineEnemies } from '../machineWorld';

const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 580;
const NPC_SPRITES = ['creature_snail', 'creature_bee', 'npc_boar'];
const NPC_ANIMS = ['snail_walk', 'bee_fly', 'boar_idle'];

// Each character gets a distinct themed palette + decor motif.
const THEMES = {
  machines:   { skyTop: 0x334155, skyBottom: 0x94a3b8, ground: 0x475569, accent: 0xfacc15, hill: 0x64748b },
  training:   { skyTop: 0x3f6212, skyBottom: 0xbef264, ground: 0x365314, accent: 0xfde047, hill: 0x4d7c0f },
  prediction: { skyTop: 0x78350f, skyBottom: 0xfbbf24, ground: 0x5a2d0b, accent: 0x06b6d4, hill: 0x92400e },
  prompts:    { skyTop: 0x1e3a8a, skyBottom: 0x60a5fa, ground: 0x1e40af, accent: 0xfde68a, hill: 0x2563eb },
  academy:    { skyTop: 0x4c1d95, skyBottom: 0xc4b5fd, ground: 0x3b0764, accent: 0xfde047, hill: 0x6d28d9 },
  creative:   { skyTop: 0x831843, skyBottom: 0xf9a8d4, ground: 0x831843, accent: 0xfde047, hill: 0xbe185d },
  safety:     { skyTop: 0x134e4a, skyBottom: 0x5eead4, ground: 0x134e4a, accent: 0xfde68a, hill: 0x0d9488 },
  final:      { skyTop: 0x0f0a1e, skyBottom: 0x6d28d9, ground: 0x1e1b4b, accent: 0xfde68a, hill: 0x4c1d95 },
};

export default class RegionScene extends Phaser.Scene {
  constructor() { super('Region'); }

  init(data) {
    this.regionId = data.regionId;
    this.avatar = data.avatar;
    this.progress = data.progress || {};
    this.muted = false;
    this.reducedMotion = false;
  }

  create() {
    const all = [...regions, finalRegion];
    this.region = all.find(r => r.id === this.regionId) || all[0];
    const idx = all.indexOf(this.region);
    this.theme = THEMES[this.regionId] || THEMES.machines;
    this.facing = 1;
    this.registry.set('activeScene', 'Region');

    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setZoom(1.3);
    this.cameras.main.setRoundPixels(true);

    if (this.regionId === 'machines') {
      this._buildMachineWorld();
    } else {
      this._buildBackground();
      this._buildGround();
      this._buildDecor();
      this._buildPlatforms();
      this._buildNPC(idx);
      this._buildReturnPortal();
      this._buildPlayer();
      this.physics.add.collider(this.player, this.platforms);
    }

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,S,SPACE');
    this.input.keyboard.on('keydown-E', () => this._tryInteract());
    this.input.keyboard.on('keydown-UP', () => this._tryReturn());
    this.input.keyboard.on('keydown-S', () => this._attack());
    this.input.keyboard.on('keydown-J', () => this._attack());

    if (this.regionId === 'machines') {
      this._machineListeners = [
        gameEvents.on('machineBegin', () => this._startMachineQuest()),
        gameEvents.on('machineContinue', () => { this.locked = false; }),
      ];
      this.events.on('shutdown', () => { (this._machineListeners || []).forEach(o => o()); gameEvents.emit('machineExit'); });
    }

    if (this.regionId === 'machines') { this.cameras.main.setZoom(1.1); }
    else { this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 40); }
    this.events.on('resume', () => { input.left = input.right = input.jump = false; });
  }

  // ─── World building ───────────────────────────────────────────────────────

  _buildBackground() {
    const t = this.theme;
    const sky = this.add.graphics();
    sky.fillStyle(t.skyTop, 1);
    sky.fillRect(0, 0, WORLD_W, WORLD_H / 2);
    sky.fillStyle(t.skyBottom, 1);
    sky.fillRect(0, WORLD_H / 2, WORLD_W, WORLD_H / 2);
    sky.setDepth(-2);

    const hills = this.add.graphics();
    hills.fillStyle(t.hill, 1);
    for (let i = -200; i < WORLD_W + 400; i += 300) hills.fillCircle(i, GROUND_Y + 40, 180);
    hills.setDepth(-1);
  }

  _buildGround() {
    this.platforms = this.physics.add.staticGroup();
    const t = this.theme;
    const g = this.add.graphics();
    g.fillStyle(t.ground, 1);
    g.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);
    g.setDepth(1);
    const grass = this.add.graphics();
    grass.fillStyle(t.accent, 1);
    grass.fillRect(0, GROUND_Y - 6, WORLD_W, 10);
    grass.setDepth(2);
    const body = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
      .setDisplaySize(WORLD_W, 128).refreshBody();
    this.platforms.add(body);
  }

  _buildDecor() {
    const t = this.theme;
    const g = this.add.graphics().setDepth(2);
    // Deterministic scatter so a given region always looks the same.
    let seed = this.regionId.charCodeAt(0);
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < 14; i++) {
      const x = 120 + rnd() * (WORLD_W - 240);
      this._drawDecor(g, x, GROUND_Y, t);
    }
  }

  _drawDecor(g, x, baseY, t) {
    switch (this.regionId) {
      case 'training':
        g.fillStyle(0x4d2a0a, 1); g.fillRect(x - 6, baseY - 60, 12, 60);
        g.fillStyle(0x16a34a, 1); g.fillCircle(x, baseY - 70, 34);
        break;
      case 'machines':
        g.fillStyle(0x94a3b8, 1); g.fillCircle(x, baseY - 30, 22);
        g.fillStyle(t.skyBottom, 1); g.fillCircle(x, baseY - 30, 10);
        g.lineStyle(3, 0x475569, 1); g.strokeCircle(x, baseY - 30, 22);
        break;
      case 'prediction':
        g.fillStyle(0x06b6d4, 1);
        g.fillTriangle(x, baseY - 50, x - 16, baseY - 20, x + 16, baseY - 20);
        g.fillStyle(0x67e8f9, 1);
        g.fillTriangle(x, baseY - 44, x - 8, baseY - 24, x + 8, baseY - 24);
        break;
      case 'prompts':
        g.fillStyle(0xfde68a, 1); g.fillRect(x - 4, baseY - 80, 8, 80);
        g.fillStyle(0xffffff, 1); g.fillTriangle(x, baseY - 80, x + 34, baseY - 55, x, baseY - 55);
        break;
      case 'academy':
        g.fillStyle(0x7c3aed, 1); g.fillRect(x - 18, baseY - 44, 36, 30);
        g.fillStyle(0xfde047, 1); g.fillRect(x - 2, baseY - 44, 4, 30);
        break;
      case 'creative':
        g.fillStyle(0xfde047, 1); this._drawStar(g, x, baseY - 38, 5, 20, 10);
        break;
      case 'safety':
        g.fillStyle(0x0d9488, 1); g.fillRoundedRect(x - 16, baseY - 52, 32, 42, 6);
        g.fillStyle(t.accent, 1); g.fillRect(x - 3, baseY - 47, 6, 32);
        break;
      default: // final — tower
        g.fillStyle(0x4c1d95, 1); g.fillRect(x - 22, baseY - 100, 44, 100);
        g.fillStyle(t.accent, 1); g.fillTriangle(x, baseY - 122, x - 26, baseY - 100, x + 26, baseY - 100);
        break;
    }
  }

  _drawStar(g, cx, cy, points, outer, inner) {
    g.beginPath();
    let rot = -Math.PI / 2;
    const step = Math.PI / points;
    g.moveTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    for (let i = 0; i < points; i++) {
      rot += step;
      g.lineTo(cx + Math.cos(rot) * inner, cy + Math.sin(rot) * inner);
      rot += step;
      g.lineTo(cx + Math.cos(rot) * outer, cy + Math.sin(rot) * outer);
    }
    g.closePath();
    g.fillPath();
  }

  _buildPlatforms() {
    const t = this.theme;
    const spots = [[320, 420, 160], [880, 360, 180], [1380, 440, 160]];
    spots.forEach(([x, y, w]) => {
      const p = this.add.graphics().setDepth(4);
      p.fillStyle(t.ground, 1); p.fillRoundedRect(x, y, w, 24, 6);
      p.fillStyle(t.accent, 1); p.fillRect(x, y, w, 6);
      const body = this.physics.add.staticImage(x + w / 2, y + 12, 'pixel')
        .setDisplaySize(w, 24).refreshBody();
      this.platforms.add(body);
    });
  }

  _buildNPC(idx) {
    const r = this.region;
    const spriteKey = NPC_SPRITES[idx % 3];
    const animKey = NPC_ANIMS[idx % 3];
    const isFly = spriteKey === 'creature_bee';
    const off = isFly ? 120 : 0;
    const x = 1200;
    const sp = this.add.sprite(x, GROUND_Y - off, spriteKey)
      .setOrigin(0.5, 1).setScale(3).setDepth(10);
    sp.play(animKey);
    const icon = this.add.sprite(x, GROUND_Y - off - 100, 'fx_exclamation')
      .setScale(2.5).setDepth(14);
    icon.play('exclaim');
    this.add.text(x, GROUND_Y - off - 124, r.npc, {
      fontSize: '16px', fontFamily: 'Arial', color: '#fde68a',
      stroke: '#2d1b4e', strokeThickness: 4
    }).setOrigin(0.5).setDepth(14);
    if (!this.reducedMotion) {
      this.tweens.add({ targets: sp, y: sp.y - 5, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.npc = { x, npcKey: r.npcKey, id: r.id, icon };
  }

  _buildReturnPortal() {
    const x = 120, y = GROUND_Y - 64;
    this._drawPortal(x, y);
    this.add.text(x, y - 150, '← חזרה לכפר', {
      fontSize: '14px', fontFamily: 'Arial', color: '#fde68a',
      stroke: '#2d1b4e', strokeThickness: 4
    }).setOrigin(0.5).setDepth(14);
    this.returnPortal = { x, y };
  }

  _drawPortal(x, y) {
    const g = this.add.graphics().setDepth(8);
    const w = 80, h = 120;
    g.fillStyle(0x4a3a6e, 1); g.fillRoundedRect(x - w / 2, y - h, w, h, 14);
    g.fillStyle(0x1a1030, 1); g.fillRoundedRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16, 10);
    g.fillStyle(0x7c3aed, 0.9); g.fillCircle(x, y - h / 2, 26);
    g.fillStyle(0x06b6d4, 0.85); g.fillCircle(x, y - h / 2, 14);
    g.lineStyle(3, 0xfde68a, 1); g.strokeRoundedRect(x - w / 2, y - h, w, h, 14);
    return g;
  }

  _buildPlayer() {
    this.player = this.physics.add.sprite(300, GROUND_Y, 'player_idle')
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setBounce(0).setDepth(12);
    this.player.body.setSize(28, 64).setOffset(18, 16);
    this.player.play('player-idle');
    this.dustSprite = this.add.sprite(this.player.x, this.player.y, 'fx_walk_dust')
      .setScale(2).setDepth(11).setAlpha(0);
  }

  // ── Machine World (futuristic visual layer for the "machines" region) ──────
  _buildMachineWorld() {
    buildMachineBackground(this);
    this.platforms = this.physics.add.staticGroup();
    buildMachineGround(this, this.platforms);
    this.onewayPlatforms = buildMachinePlatforms(this);
    this.npc = buildMachineNPC(this, this.region);
    this.returnPortal = buildMachinePortal(this);
    buildMachineTerminals(this);
    buildMachineEffects(this);
    this._buildPlayer();
    this.physics.add.collider(this.player, this.platforms);
    // One-way tech platforms: jump up through, land when falling onto the top.
    this.physics.add.collider(this.player, this.onewayPlatforms, null, (player, p) => {
      if (player.body.velocity.y < 0) return false;
      const prevBottom = player.body.prev.y + player.body.height;
      return prevBottom <= p.body.y + 2;
    });
    // Combat quest state: entrance → briefing → active → complete
    this.enemies = [];
    this.kills = 0;
    this.questState = 'entrance';
    this.locked = true;
    this.attacking = false;
    this.attackCooldown = 0;
    // Drop-in entrance: player falls from above the screen.
    this.player.y = -80;
    this.player.body.setCollideWorldBounds(false).setAllowGravity(true);
    gameEvents.emit('machineEnter');
  }

  _startMachineQuest() {
    this.questState = 'active';
    this.locked = false;
    this.enemies = buildMachineEnemies(this);
    this.enemies.forEach(e => this.physics.add.collider(e.sprite, this.platforms));
    gameEvents.emit('machineQuestStart', { total: 3 });
  }

  _updateMachineCamera() {
    const cam = this.cameras.main;
    const vw = cam.width / cam.zoom, vh = cam.height / cam.zoom;
    let tx = this.player.x - vw * 0.40;
    let ty = this.player.y - vh * 0.62;
    tx = Phaser.Math.Clamp(tx, 0, Math.max(0, WORLD_W - vw));
    ty = Phaser.Math.Clamp(ty, 0, Math.max(0, WORLD_H - vh));
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, tx, 0.12);
    cam.scrollY = Phaser.Math.Linear(cam.scrollY, ty, 0.12);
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

    if (this.locked) {
      this.player.setVelocityX(0);
    } else {
      if (left && !right) { this.player.setVelocityX(-180); this.player.flipX = true; this.facing = -1; }
      else if (right && !left) { this.player.setVelocityX(180); this.player.flipX = false; this.facing = 1; }
      else { this.player.setVelocityX(0); }
      if (jumpPressed && onGround) { this.player.setVelocityY(-540); this._playBlip(520); }
    }

    let next = 'player-idle';
    if (!onGround) next = 'player-jump';
    else if (Math.abs(this.player.body.velocity.x) > 5) next = 'player-run';
    if (this.player.anims.currentAnim?.key !== next) {
      this.player.anims.play(next, true);
      this._syncBodyOffset();
    }

    if (!this.locked && onGround && left !== right) {
      this.dustSprite.setPosition(this.player.x, this.player.y);
      this.dustSprite.setAlpha(0.8).play('dust', true);
    } else this.dustSprite.setAlpha(0);

    let nearNPC = null;
    if (this.npc && Math.abs(this.npc.x - this.player.x) < 80) nearNPC = this.npc;
    const nearReturn = this.returnPortal && Math.abs(this.returnPortal.x - this.player.x) < 80;

    if (nearNPC !== this._lastNPC || nearReturn !== this._lastReturn) {
      this._lastNPC = nearNPC; this._lastReturn = nearReturn;
      gameEvents.emit('nearby', {
        npc: nearNPC ? nearNPC.npcKey : null,
        portal: nearReturn ? 'return' : null,
        region: this.regionId,
        locked: false,
      });
    }

    if (input.interact) { this._tryInteract(); input.interact = false; }
    if (input.up) { this._tryReturn(); input.up = false; }
    if (input.swing) { this._attack(); input.swing = false; }
    if (this.regionId === 'machines') {
      if (this.attackCooldown > 0) this.attackCooldown--;
      if (this.questState === 'entrance' && onGround) {
        this.questState = 'briefing';
        this.player.body.setCollideWorldBounds(true);
        gameEvents.emit('machineBriefing');
      }
      updateMachineEnemies(this.enemies);
    }
    if (this.regionId === 'machines') this._updateMachineCamera();
  }

  _syncBodyOffset() {
    const f = this.player.frame;
    if (!f) return;
    this.player.body.setOffset((f.realWidth - 28) / 2, f.realHeight - 64);
  }

  // ─── Interaction helpers ──────────────────────────────────────────────────

  _tryInteract() {
    if (this._lastNPC) { this._playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey, id: this._lastNPC.id }); }
  }

  _tryReturn() {
    if (this._lastReturn) {
      this._playBlip(440);
      this.scene.start('Town', { avatar: this.avatar, progress: this.progress, fromRegion: this.regionId });
    }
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
    this.tweens.add({ targets: fx, alpha: { from: 1, to: 0 }, duration: 250, onComplete: () => fx.destroy() });
    this.tweens.add({
      targets: this.player, angle: { from: 0, to: this.facing * -15 }, duration: 90, yoyo: true, ease: 'Quad.out',
      onComplete: () => { this.player.setAngle(0); this._swinging = false; }
    });
  }

  // ── Machine World combat (J / S = slash) ───────────────────────────────────
  _attack() {
    if (this.regionId !== 'machines') { this._swing(); return; }
    if (this.locked || this.attacking || this.attackCooldown > 0) return;
    this.attacking = true;
    this.attackCooldown = 18; // ~300 ms cooldown
    this._playBlip(280);
    const cx = this.player.x + this.facing * 30, cy = this.player.y - 44;
    const a0 = this.facing > 0 ? -1.1 : Math.PI - 1.1;
    const a1 = this.facing > 0 ? 1.1 : Math.PI + 1.1;
    const fx = this.add.graphics().setDepth(13);
    // Bright cyan crescent slash with a soft glow — matches the Machine World UI.
    fx.lineStyle(12, 0x00f2ff, 0.28); fx.beginPath(); fx.arc(cx, cy, 40, a0, a1, false); fx.strokePath();
    fx.lineStyle(7, 0x00f2ff, 0.9); fx.beginPath(); fx.arc(cx, cy, 40, a0, a1, false); fx.strokePath();
    fx.lineStyle(3, 0xffffff, 0.95); fx.beginPath(); fx.arc(cx, cy, 40, a0, a1, false); fx.strokePath();
    this.tweens.add({ targets: fx, alpha: { from: 1, to: 0 }, duration: 280, onComplete: () => fx.destroy() });
    this.tweens.add({ targets: this.player, angle: { from: 0, to: this.facing * -12 }, duration: 90, yoyo: true, ease: 'Quad.out' });
    const hitX = this.player.x + this.facing * 40;
    (this.enemies || []).forEach(e => {
      if (!e.alive || !e.sprite.active) return;
      if (Math.abs(e.sprite.x - hitX) < 52 && Math.abs(e.sprite.y - this.player.y) < 80) this._hitEnemy(e);
    });
    this.time.delayedCall(300, () => { this.attacking = false; });
  }

  _hitEnemy(e) {
    e.hp -= 1;
    this._playBlip(500);
    if (e.hp > 0) {
      this.tweens.add({ targets: e.sprite, scaleX: e.baseScale * 1.2, scaleY: e.baseScale * 1.2, duration: 80, yoyo: true });
      e.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => { if (e.sprite.active) e.sprite.setTint(0x3fae5a); });
      this._floatText(e.sprite.x, e.sprite.y - 50, '!', '#fca5a5');
    } else {
      e.alive = false;
      this._playBlip(700);
      this.tweens.add({ targets: e.sprite, alpha: 0, scaleX: 0.2, scaleY: 0.2, duration: 300, onComplete: () => e.sprite.destroy() });
      this._floatText(e.sprite.x, e.sprite.y - 50, '-1', '#fde047');
      this.kills++;
      gameEvents.emit('machineKill', { kills: this.kills, total: 3 });
      if (this.kills >= 3 && this.questState === 'active') {
        this.questState = 'complete';
        gameEvents.emit('machineComplete');
      }
    }
  }

  _floatText(x, y, text, color) {
    const t = this.add.text(x, y, text, { fontSize: '20px', fontFamily: 'Arial', color, stroke: '#000000', strokeThickness: 4, fontStyle: 'bold' }).setOrigin(0.5).setDepth(50);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 800, ease: 'Sine.out', onComplete: () => t.destroy() });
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