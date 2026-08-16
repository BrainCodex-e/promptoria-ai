import Phaser from 'phaser';
import { regions, scrolls, finalRegion } from '@/lib/gameData';
import { input } from '../inputState';
import { gameEvents } from '../gameEvents';

const WORLD_W = 3900, WORLD_H = 720, GROUND_Y = 620;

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
    this.cameras.main.setBackgroundColor('#2dd4bf');
    this.cameras.main.setZoom(1.3);
    this.unlocked = this.progress.completed || [];
    this.facing = 1;

    this.buildBackground();
    this.buildGround();
    this.buildDecor();
    this.buildScrolls();
    this.buildPortals();
    this.buildNPCs();
    this.buildPlayer();
    this.buildBetty();

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.overlap(this.player, this.scrollGroup, this.collectScroll, null, this);

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,Q,I,M,SPACE');
    this.input.keyboard.on('keydown-E', () => this.tryInteract());
    this.input.keyboard.on('keydown-UP', () => this.tryPortal());
    this.input.keyboard.on('keydown-Q', () => gameEvents.emit('openQuestLog'));
    this.input.keyboard.on('keydown-I', () => gameEvents.emit('openInventory'));
    this.input.keyboard.on('keydown-M', () => gameEvents.emit('openMap'));

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 40);
    this.updatePortalStates();
    this.events.on('resume', () => { input.left = input.right = input.jump = false; });
  }

  addPlatform(x, y, w) {
    this.add.tileSprite(x, y, w, 32, 'platformTile').setOrigin(0, 0).setDepth(4);
    const body = this.physics.add.staticImage(x + w / 2, y + 16, 'pixel').setDisplaySize(w, 32).refreshBody();
    this.platforms.add(body);
  }

  buildBackground() {
    this.add.image(0, 0, 'sky').setOrigin(0, 0).setDisplaySize(WORLD_W, WORLD_H).setScrollFactor(0).setDepth(0);
    for (let i = 0; i < 9; i++) this.add.image(i * 520 + 120, 470, 'mountain').setScrollFactor(0.2).setScale(1.6).setAlpha(0.85).setDepth(1);
    for (let i = 0; i < 10; i++) this.add.image(i * 420 - 60, 560, 'hill').setScrollFactor(0.4).setScale(1.4).setAlpha(0.9).setDepth(1);
    for (let i = 0; i < 7; i++) this.add.image(i * 600 + 200, 560, 'house').setScrollFactor(0.55).setScale(0.9).setAlpha(0.8).setDepth(2);
    for (let i = 0; i < 14; i++) this.add.image(i * 320 + 80, 60 + (i % 3) * 40, 'cloud').setScrollFactor(0.5).setScale(1.4).setAlpha(0.9).setDepth(1);
  }
  buildGround() {
    this.platforms = this.physics.add.staticGroup();
    this.add.tileSprite(0, GROUND_Y, WORLD_W, 120, 'groundTile').setOrigin(0, 0).setDepth(3);
    const g = this.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 60, 'pixel').setDisplaySize(WORLD_W, 120).refreshBody();
    this.platforms.add(g);
  }
  buildDecor() {
    [120, 880, 1860, 2760, 3560].forEach(x => this.add.image(x, GROUND_Y, 'house').setOrigin(0.5, 1).setScale(2.2).setDepth(5));
    [60, 360, 640, 1180, 1660, 2140, 2620, 3100, 3300, 3660].forEach(x => this.add.image(x, GROUND_Y, 'tree').setOrigin(0.5, 1).setScale(2).setDepth(6));
    [200, 760, 1340, 2080, 2560, 3220].forEach(x => this.add.image(x, GROUND_Y, 'bush').setOrigin(0.5, 1).setScale(2).setDepth(6));
    [300, 980, 1740, 2480, 3180].forEach(x => this.add.image(x, GROUND_Y, 'fence').setOrigin(0.5, 1).setScale(2).setDepth(6));
    regions.forEach(r => {
      this.add.image(r.x + 20, GROUND_Y, 'lantern').setOrigin(0.5, 1).setScale(2.2).setDepth(7);
      this.add.image(r.x + 120, GROUND_Y, 'lantern').setOrigin(0.5, 1).setScale(2.2).setDepth(7);
    });
    [40, 160, 260, 420, 560, 700, 820, 960, 1100, 1280, 1420, 1600, 1760, 1900, 2060, 2200, 2360, 2500, 2660, 2800, 2960, 3120, 3260, 3400, 3520, 3680, 3780].forEach(x => this.add.image(x + ((x * 7) % 20), GROUND_Y, 'flower').setOrigin(0.5, 1).setScale(2).setDepth(8));
  }
  buildScrolls() {
    this.scrollGroup = this.physics.add.group();
    const collected = this.progress.scrolls || [];
    scrolls.forEach((s, i) => {
      if (collected.includes(s.id)) return;
      const py = 470 + (i % 2) * 40;
      this.addPlatform(s.x - 50, py + 40, 120);
      const sp = this.physics.add.sprite(s.x, py, 'scroll').setScale(2.2).setDepth(9);
      sp.body.setAllowGravity(false); sp.body.setImmovable(true);
      sp.setData('id', s.id); sp.setData('text', s.text);
      this.scrollGroup.add(sp);
      if (!this.reducedMotion) this.tweens.add({ targets: sp, y: py - 6, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
  }
  buildPortals() {
    this.portalList = [];
    regions.forEach(r => {
      const x = r.x + 70, y = GROUND_Y - 34;
      const c = this.add.container(x, y).setDepth(7);
      const frame = this.add.image(0, 34, 'portalFrame').setOrigin(0.5, 1).setScale(1.3);
      const vortex = this.add.graphics(); vortex.x = 0; vortex.y = -9; c.add(frame); c.add(vortex);
      this.drawVortex(vortex, 0x64748b, 0);
      if (!this.reducedMotion) this.tweens.add({ targets: c, y: y - 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.portalList.push({ id: r.id, x, y, vortex, open: false });
    });
    const fx = finalRegion.x + 60, fy = GROUND_Y - 40;
    const fc = this.add.container(fx, fy).setDepth(7);
    const fframe = this.add.image(0, 40, 'portalFrame').setOrigin(0.5, 1).setScale(1.5);
    const fvortex = this.add.graphics(); fvortex.x = 0; fvortex.y = -10; fc.add(fframe); fc.add(fvortex);
    this.drawVortex(fvortex, 0x64748b, 0);
    if (!this.reducedMotion) this.tweens.add({ targets: fc, y: fy - 5, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.portalList.push({ id: 'final', x: fx, y: fy, vortex: fvortex, open: false });
  }
  drawVortex(g, color, t) {
    g.clear();
    g.fillStyle(color, 0.45); g.fillCircle(0, 0, 22);
    g.fillStyle(0x0e0a2e, 0.85); g.fillCircle(0, 0, 15);
    for (let i = 0; i < 4; i++) { const a = t + i * Math.PI / 2; g.lineStyle(3, color, 0.9); g.beginPath(); g.arc(0, 0, 17, a, a + 1.2); g.strokePath(); }
    g.fillStyle(0xffffff, 0.85); g.fillCircle(0, 0, 4);
  }
  buildNPCs() {
    this.npcList = [];
    const all = [...regions, finalRegion];
    all.forEach(r => {
      const sp = this.add.image(r.x, GROUND_Y, 'npc_' + r.npcKey).setOrigin(0.5, 1).setScale(3).setDepth(10);
      const icon = this.add.text(r.x, GROUND_Y - 100, '❗', { fontSize: '22px' }).setOrigin(0.5).setDepth(14);
      this.add.text(r.x, GROUND_Y - 124, r.npc, { fontSize: '14px', fontFamily: 'Arial', color: '#fde68a', stroke: '#2d1b4e', strokeThickness: 4 }).setOrigin(0.5).setDepth(14);
      if (!this.reducedMotion) this.tweens.add({ targets: sp, y: GROUND_Y - 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.npcList.push({ id: r.id, npcKey: r.npcKey, x: r.x, y: GROUND_Y, icon });
    });
  }
  buildPlayer() {
    this.player = this.physics.add.sprite(220, GROUND_Y - 36, 'player_idle').setOrigin(0.5, 0.5).setScale(4).setCollideWorldBounds(true).setBounce(0.05).setDepth(12);
    this.player.body.setSize(10, 16).setOffset(1, 2);
    this.anims.create({ key: 'idle', frames: [{ key: 'player_idle' }], repeat: -1 });
    this.anims.create({ key: 'walk', frames: [{ key: 'player_walk1' }, { key: 'player_walk2' }], frameRate: 8, repeat: -1 });
    this.anims.create({ key: 'jump', frames: [{ key: 'player_jump' }], repeat: -1 });
    this.player.play('idle');
    this.playerName = this.add.text(this.player.x, this.player.y - 52, this.progress.nickname || 'הרפתקן/ית', { fontSize: '16px', fontFamily: 'Arial', color: '#ffffff', stroke: '#2d1b4e', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
  }
  buildBetty() {
    this.betty = this.add.image(this.player.x + 28, this.player.y - 56, 'betty').setOrigin(0.5).setScale(3).setDepth(15);
    if (!this.reducedMotion) this.tweens.add({ targets: this.betty, scale: 3.25, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  update() {
    if (!this.player) return;
    const left = input.left || this.cursors.left.isDown || this.keys.A.isDown;
    const right = input.right || this.cursors.right.isDown || this.keys.D.isDown;
    const jump = input.jump || this.cursors.space.isDown || this.keys.SPACE.isDown;
    const onGround = this.player.body.blocked.down;

    if (left && !right) { this.player.setVelocityX(-160); this.player.flipX = true; this.facing = -1; }
    else if (right && !left) { this.player.setVelocityX(160); this.player.flipX = false; this.facing = 1; }
    else { this.player.setVelocityX(0); }
    if (jump && onGround) { this.player.setVelocityY(-520); this.playBlip(520); }
    if (!onGround) this.player.anims.play('jump', true);
    else if (left !== right) this.player.anims.play('walk', true);
    else this.player.anims.play('idle', true);

    this.playerName.x = this.player.x; this.playerName.y = this.player.y - 52;
    this.betty.x = Phaser.Math.Linear(this.betty.x, this.player.x + 28 * this.facing, 0.06);
    this.betty.y = Phaser.Math.Linear(this.betty.y, this.player.y - 56 + (this.reducedMotion ? 0 : Math.sin(this.time.now / 400) * 5), 0.1);
    this.betty.flipX = this.facing < 0;

    if (!this.reducedMotion) { const t = this.time.now / 600; this.portalList.forEach(p => this.drawVortex(p.vortex, p.open ? (p.id === 'final' ? 0xfacc15 : 0xa855f7) : 0x64748b, t)); }

    let nearNPC = null, nearPortal = null, bestN = 80, bestP = 80;
    this.npcList.forEach(n => { const d = Math.abs(n.x - this.player.x); if (d < bestN && Math.abs(n.y - this.player.y) < 150) { bestN = d; nearNPC = n; } });
    this.portalList.forEach(p => { const d = Math.abs(p.x - this.player.x); if (d < bestP && Math.abs(p.y - this.player.y) < 150) { bestP = d; nearPortal = p; } });
    if (nearNPC !== this._lastNPC || nearPortal !== this._lastPortal) {
      this._lastNPC = nearNPC; this._lastPortal = nearPortal;
      const finalOpen = this.unlocked.length === regions.length;
      gameEvents.emit('nearby', { npc: nearNPC ? nearNPC.npcKey : null, portal: nearPortal ? nearPortal.id : null, locked: nearPortal ? !(nearPortal.id === 'final' ? finalOpen : this.unlocked.includes(nearPortal.id)) : false });
    }
    if (input.interact) { this.tryInteract(); input.interact = false; }
    if (input.up) { this.tryPortal(); input.up = false; }
    this._pt = (this._pt || 0) + 1;
    if (this._pt % 15 === 0) gameEvents.emit('player', { x: this.player.x });
  }

  tryInteract() { if (this._lastNPC) { this.playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey, id: this._lastNPC.id }); } }
  tryPortal() {
    const p = this._lastPortal; if (!p) return;
    const open = p.id === 'final' ? this.unlocked.length === regions.length : this.unlocked.includes(p.id);
    if (open) { this.playBlip(440); gameEvents.emit('portal', { id: p.id }); }
    else gameEvents.emit('locked', { id: p.id });
  }
  collectScroll(player, scroll) { const id = scroll.getData('id'); gameEvents.emit('collect', { id, text: scroll.getData('text') }); scroll.destroy(); this.playBlip(660); }

  updatePortalStates() {
    this.unlocked = (this.progress && this.progress.completed) || [];
    this.portalList.forEach(p => { p.open = p.id === 'final' ? this.unlocked.length === regions.length : this.unlocked.includes(p.id); });
    this.npcList.forEach(n => { const done = this.unlocked.includes(n.id); if (n.icon) { n.icon.setText(done ? '✓' : '❗'); n.icon.setColor(done ? '#86efac' : '#fbbf24'); } });
  }

  playBlip(freq) {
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