import Phaser from 'phaser';

/**
 * MapGenerator builds a level from a data object using clean temporary Phaser
 * graphics for all gameplay art (platforms, climbables, portals, backgrounds).
 * No external image assets are rendered in the gameplay layers, so there is
 * zero risk of checkerboard / asset-sheet crops / rectangular crops. Collision
 * is always invisible and separate from the artwork.
 *
 * `this.H` is the map's logical height (used for sy = H - y). `this.Hbot` adds a
 * margin below the ground so the camera can frame the ground higher on screen.
 */
const MARGIN = 320;

export default class MapGenerator {
  constructor(scene, mapData) {
    this.scene = scene;
    this.map = mapData;
    this.H = mapData.height;
    this.Hbot = mapData.height + MARGIN;
    this.platforms = null;
    this.climbableGroup = null;
    this.climbables = [];
    this.portals = [];
    this.npcs = [];
    this.monsters = [];
    this.monsterGroup = null;
    this.chests = [];
  }

  sy(y) { return this.H - y; }

  build() {
    this._buildBackground();
    this._buildPlatforms();
    this._buildClimbables();
    this._buildPortals();
    this._buildNPCs();
    this._buildMonsters();
    this._buildChests();
    // Trees / decorations / foreground overlays are intentionally disabled until
    // the camera framing is verified — they were producing checkerboard/crop artifacts.
    return this;
  }

  // ─── Parallax background (graphics silhouettes, no images) ────────────────

  _buildBackground() {
    const W = this.map.width, H = this.H, Hbot = this.Hbot;
    // Sky (far parallax)
    const sky = this.scene.add.graphics().setDepth(-10).setScrollFactor(0.15);
    sky.fillStyle(0x7dd3fc, 1); sky.fillRect(0, 0, W, Hbot);
    sky.fillStyle(0xffffff, 0.45);
    for (let i = 0; i < 10; i++) {
      const cx = (i * 460 + 200) % W;
      sky.fillEllipse(cx, 110 + (i % 3) * 70, 220, 56);
    }
    // Distant mountains
    const mtn = this.scene.add.graphics().setDepth(-9).setScrollFactor(0.20);
    mtn.fillStyle(0x7a9b6a, 1);
    for (let x = -200; x < W + 400; x += 280) mtn.fillCircle(x, H * 0.50, 200);
    // Mid forest canopy
    const mid = this.scene.add.graphics().setDepth(-8).setScrollFactor(0.35);
    mid.fillStyle(0x4d7a2e, 1);
    for (let x = -150; x < W + 300; x += 200) mid.fillCircle(x, H * 0.62, 160);
    // Near forest trees
    const near = this.scene.add.graphics().setDepth(-7).setScrollFactor(0.50);
    near.fillStyle(0x2f5a1f, 1);
    for (let x = -120; x < W + 240; x += 170) near.fillCircle(x, H * 0.72, 130);
  }

  // ─── Platforms (invisible collision + clean graphics art) ────────────────

  _buildPlatforms() {
    this.platforms = this.scene.physics.add.staticGroup();
    this.map.platforms.forEach(p => this._addPlatform(p));
  }

  _addPlatform(p) {
    const top = this.sy(p.y);
    const w = p.x2 - p.x1;
    const cx = (p.x1 + p.x2) / 2;
    const collisionH = p.type === 'branch' ? 16 : 20;
    const body = this.scene.physics.add.staticImage(cx, top + collisionH / 2, 'pixel')
      .setDisplaySize(w, collisionH).refreshBody().setVisible(false);
    this.platforms.add(body);
    this._drawPlatform(p, top, w);
  }

  _drawPlatform(p, top, w) {
    const isGround = p.id === 'P1';
    const grassH = isGround ? 26 : 18;
    const dirtH = isGround ? (this.Hbot - top - grassH) : 70;
    const g = this.scene.add.graphics().setDepth(3);
    if (p.type === 'hidden') g.setAlpha(0.6);
    // Dirt body
    g.fillStyle(0x5c4033, 1);
    g.fillRect(p.x1, top + grassH, w, dirtH);
    g.fillStyle(0x3d2a20, 1);
    g.fillRect(p.x1, top + grassH + dirtH - 22, w, 22);
    // Grass top
    g.fillStyle(0x4d7a2e, 1);
    g.fillRect(p.x1, top, w, grassH);
    g.fillStyle(0x6fae3e, 1);
    g.fillRect(p.x1, top, w, 7);
    // Grass tufts above the surface
    g.fillStyle(0x6fae3e, 1);
    for (let x = p.x1 + 12; x < p.x2; x += 32) g.fillRect(x, top - 5, 4, 9);
  }

  // ─── Climbables (invisible zone + simple graphics vine/rope) ─────────────

  _buildClimbables() {
    this.climbableGroup = this.scene.physics.add.staticGroup();
    this.map.climbables.forEach(c => {
      const top = this.sy(c.y2), bottom = this.sy(c.y1);
      const ch = bottom - top;
      const zone = this.scene.add.zone(c.x, (top + bottom) / 2, 40, ch);
      this.scene.physics.world.enable(zone, Phaser.Physics.Arcade.STATIC_BODY);
      this.climbableGroup.add(zone);
      this._drawClimbable(c, top, bottom);
      this.climbables.push({ ...c, zone });
    });
  }

  _drawClimbable(c, top, bottom) {
    const g = this.scene.add.graphics().setDepth(5);
    if (c.type === 'vine') {
      g.lineStyle(5, 0x4d7a2e, 1);
      g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      g.fillStyle(0x6fae3e, 1);
      for (let y = top + 16; y < bottom; y += 36) {
        g.fillEllipse(c.x - 10, y, 14, 8);
        g.fillEllipse(c.x + 10, y + 18, 14, 8);
      }
    } else {
      g.lineStyle(4, 0x8b5a2b, 1);
      g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      g.lineStyle(2, 0x5c4033, 1);
      for (let y = top + 6; y < bottom; y += 14) {
        g.beginPath(); g.moveTo(c.x - 3, y); g.lineTo(c.x + 3, y + 7); g.strokePath();
      }
    }
  }

  // ─── Portals (graphics glow, interaction separate) ──────────────────────

  _buildPortals() {
    this.map.portals.forEach(p => {
      const x = p.x, y = this.sy(p.y);
      const isExit = p.id.includes('exit');
      const color = isExit ? 0xfbbf24 : 0x3b82f6;
      const ring = this.scene.add.graphics().setDepth(8);
      ring.fillStyle(color, 0.25); ring.fillCircle(x, y - 55, 52);
      ring.fillStyle(color, 0.45); ring.fillCircle(x, y - 55, 40);
      ring.fillStyle(0xffffff, 0.5); ring.fillCircle(x, y - 55, 24);
      ring.lineStyle(3, color, 1); ring.strokeCircle(x, y - 55, 52);
      this.scene.tweens.add({ targets: ring, scaleX: 1.08, scaleY: 1.08, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.scene.add.text(x, y - 130, isExit ? 'המפה הבאה' : 'כפר', {
        fontSize: '13px', fontFamily: 'Arial', color: '#fde68a', stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      this.portals.push({ id: p.id, x, y, destination: p.destination });
    });
  }

  // ─── NPCs ───────────────────────────────────────────────────────────────

  _buildNPCs() {
    this.map.npcs.forEach(n => {
      const x = n.x, y = this.sy(n.y);
      const sp = this.scene.add.sprite(x, y - 60, 'creature_bee')
        .setOrigin(0.5, 1).setScale(3).setDepth(10);
      sp.play('bee_fly');
      const icon = this.scene.add.sprite(x, y - 150, 'fx_exclamation').setScale(2.5).setDepth(14);
      icon.play('exclaim');
      this.scene.add.text(x, y - 174, n.name, {
        fontSize: '16px', fontFamily: 'Arial', color: '#fde68a',
        stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      if (!this.scene.reducedMotion) {
        this.scene.tweens.add({ targets: sp, y: sp.y - 6, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.npcs.push({ id: n.id, x, y, npcKey: n.npcKey, name: n.name });
    });
  }

  // ─── Monsters (existing transparent sprites only — no checkerboard) ──────

  _monsterKey(type) {
    if (type === 'boar') return 'npc_boar';
    if (type === 'wisp') return 'creature_bee'; // flying placeholder
    return 'creature_snail';
  }

  _buildMonsters() {
    this.monsterGroup = this.scene.physics.add.group();
    this.map.monsterSpawns.forEach(s => {
      const flying = s.type === 'wisp';
      const key = this._monsterKey(s.type);
      if (!this.scene.textures.exists(key)) return;
      const m = this.scene.physics.add.sprite(s.x, this.sy(s.y), key)
        .setOrigin(0.5, 1).setScale(s.scale || 2).setCollideWorldBounds(true).setDepth(10);
      if (flying) {
        m.body.setAllowGravity(false);
        m.setOrigin(0.5, 0.5);
        m.setData('phase', Math.random() * Math.PI * 2);
        m.play('bee_fly');
      } else {
        this.scene.physics.add.collider(m, this.platforms);
        m.play(s.type === 'boar' ? 'boar_idle' : 'snail_walk');
      }
      m.setData('origin', s.x); m.setData('range', s.range); m.setData('dir', 1);
      m.setData('alive', true); m.setData('flying', flying); m.setData('type', s.type);
      this.monsterGroup.add(m);
      this.monsters.push(m);
    });
  }

  updateMonsters() {
    this.monsters.forEach(m => {
      if (!m.getData('alive') || !m.active) return;
      const origin = m.getData('origin');
      const range = m.getData('range');
      let dir = m.getData('dir');
      if (m.getData('flying')) {
        m.setVelocityX(30 * dir);
        m.setVelocityY(Math.sin(this.scene.time.now / 600 + m.getData('phase')) * 40);
      } else {
        m.setVelocityX(45 * dir);
      }
      m.flipX = dir < 0;
      if (m.x > origin + range) dir = -1;
      else if (m.x < origin - range) dir = 1;
      m.setData('dir', dir);
    });
  }

  // ─── Chests ─────────────────────────────────────────────────────────────

  _buildChests() {
    this.map.chests.forEach(c => {
      const x = c.x, y = this.sy(c.y);
      const sp = this.scene.add.sprite(x, y, 'item_chest')
        .setOrigin(0.5, 1).setScale(2.5).setDepth(10);
      this.chests.push({ id: c.id, x, y, sprite: sp, opened: false });
    });
  }
}