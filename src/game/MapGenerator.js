import Phaser from 'phaser';

/**
 * MapGenerator reads a map data object and constructs the level in a Phaser
 * scene: parallax background, platforms (collision), climbables, portals,
 * NPCs, monsters, chests and decorations. Reusable across any map.
 */
export default class MapGenerator {
  constructor(scene, mapData) {
    this.scene = scene;
    this.map = mapData;
    this.H = mapData.height;
    this.platforms = null;
    this.climbableGroup = null;
    this.climbables = [];
    this.portals = [];
    this.npcs = [];
    this.monsters = [];
    this.monsterGroup = null;
    this.chests = [];
  }

  // height-above-bottom → screen y
  sy(y) { return this.H - y; }

  build() {
    this._buildBackground();
    this._buildPlatforms();
    this._buildClimbables();
    this._buildPortals();
    this._buildNPCs();
    this._buildMonsters();
    this._buildChests();
    this._buildDecorations();
    this._buildForeground();
    return this;
  }

  // ─── Parallax background ──────────────────────────────────────────────────

  _buildBackground() {
    const W = this.map.width, H = this.H;
    const sky = this.scene.add.graphics().setDepth(-10);
    sky.fillStyle(0x87ceeb, 1); sky.fillRect(-200, 0, W + 400, H * 0.55);
    sky.fillStyle(0xc8ecf7, 1); sky.fillRect(-200, H * 0.55, W + 400, H * 0.45);
    sky.setScrollFactor(0);

    const clouds = this.scene.add.graphics().setDepth(-9);
    clouds.fillStyle(0xffffff, 0.85);
    [200, 700, 1300, 1900, 2500, 3100].forEach(x => {
      const cy = 90 + (x % 3) * 40;
      clouds.fillCircle(x, cy, 30);
      clouds.fillCircle(x + 30, cy + 5, 24);
      clouds.fillCircle(x - 28, cy + 6, 22);
    });
    clouds.setScrollFactor(0.1);

    const mtn = this.scene.add.graphics().setDepth(-8);
    mtn.fillStyle(0x6b8f6b, 1);
    for (let x = -200; x < W + 400; x += 260) mtn.fillTriangle(x, H - 180, x + 130, H - 420, x + 260, H - 180);
    mtn.fillStyle(0x5a7d5a, 1);
    for (let x = -100; x < W + 400; x += 320) mtn.fillTriangle(x, H - 180, x + 160, H - 360, x + 320, H - 180);
    mtn.setScrollFactor(0.25);

    const dt = this.scene.add.graphics().setDepth(-7);
    dt.fillStyle(0x3f6a2f, 1);
    for (let x = -100; x < W + 400; x += 90) {
      dt.fillRect(x, H - 260, 8, 80);
      dt.fillCircle(x + 4, H - 270, 30);
    }
    dt.setScrollFactor(0.45);

    const wf = this.scene.add.graphics().setDepth(-6);
    wf.fillStyle(0xa0d8f1, 0.7);
    [1100, 2950].forEach(x => { wf.fillRect(x, H - 500, 30, 320); wf.fillRect(x + 6, H - 500, 4, 320); });
    wf.fillStyle(0xeff6ff, 0.85);
    [1100, 2950].forEach(x => { wf.fillRect(x + 11, H - 500, 3, 320); });
    wf.setScrollFactor(0.55);
  }

  // ─── Platforms (collision + visuals) ─────────────────────────────────────

  _buildPlatforms() {
    this.platforms = this.scene.physics.add.staticGroup();
    this.map.platforms.forEach(p => {
      const w = p.x2 - p.x1;
      const top = this.sy(p.y);
      const g = this.scene.add.graphics().setDepth(3);
      let bodyH = 40;
      if (p.type === 'grass') {
        g.fillStyle(0x5c3a1f, 1); g.fillRect(p.x1, top + 14, w, 30);
        g.fillStyle(0x4d8f3a, 1); g.fillRoundedRect(p.x1, top, w, 18, 6);
        g.fillStyle(0x66a84a, 1); g.fillRect(p.x1, top, w, 6);
        bodyH = 44;
      } else if (p.type === 'branch') {
        g.fillStyle(0x8b5a2b, 1); g.fillRoundedRect(p.x1, top, w, 22, 8);
        g.fillStyle(0x6b4423, 1); g.fillRect(p.x1, top + 5, w, 4);
        bodyH = 22;
      } else if (p.type === 'rock') {
        g.fillStyle(0x8b8b8b, 1); g.fillRoundedRect(p.x1, top, w, 26, 8);
        g.fillStyle(0x6b6b6b, 1); g.fillRect(p.x1, top + 7, w, 4);
        bodyH = 26;
      } else { // hidden
        g.fillStyle(0x4d8f3a, 0.7); g.fillRoundedRect(p.x1, top, w, 16, 6);
        g.fillStyle(0x66a84a, 0.7); g.fillRect(p.x1, top, w, 5);
        bodyH = 16;
      }
      const body = this.scene.physics.add.staticImage((p.x1 + p.x2) / 2, top + bodyH / 2, 'pixel')
        .setDisplaySize(w, bodyH).refreshBody();
      this.platforms.add(body);
    });
  }

  // ─── Climbables (vine / rope zones) ──────────────────────────────────────

  _buildClimbables() {
    this.climbableGroup = this.scene.physics.add.staticGroup();
    this.map.climbables.forEach(c => {
      const top = this.sy(c.y2);
      const bottom = this.sy(c.y1);
      const cy = (top + bottom) / 2;
      const ch = bottom - top;
      const zone = this.scene.add.zone(c.x, cy, 40, ch);
      this.scene.physics.world.enable(zone, Phaser.Physics.Arcade.STATIC_BODY);
      this.climbableGroup.add(zone);
      this._drawClimbable(c, top, bottom);
      this.climbables.push({ ...c, zone });
    });
  }

  _drawClimbable(c, top, bottom) {
    const g = this.scene.add.graphics().setDepth(5);
    if (c.type === 'vine') {
      g.lineStyle(6, 0x4d8f3a, 1); g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      g.lineStyle(3, 0x66a84a, 1); g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      for (let y = top + 20; y < bottom; y += 60) {
        g.fillStyle(0x66a84a, 1); g.fillCircle(c.x - 9, y, 5);
        g.fillStyle(0x4d8f3a, 1); g.fillCircle(c.x + 9, y + 30, 5);
      }
    } else {
      g.lineStyle(5, 0x8b5a2b, 1); g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      g.lineStyle(2, 0x5c3a1f, 1); g.beginPath(); g.moveTo(c.x, top); g.lineTo(c.x, bottom); g.strokePath();
      for (let y = top + 10; y < bottom; y += 50) { g.fillStyle(0x5c3a1f, 1); g.fillCircle(c.x, y, 4); }
    }
  }

  // ─── Portals ─────────────────────────────────────────────────────────────

  _buildPortals() {
    this.map.portals.forEach(p => {
      const x = p.x, y = this.sy(p.y);
      this._drawPortal(x, y);
      this.portals.push({ id: p.id, x, y, destination: p.destination });
    });
  }

  _drawPortal(x, y) {
    const g = this.scene.add.graphics().setDepth(8);
    const w = 70, h = 100;
    g.fillStyle(0x1e3a8a, 0.9); g.fillRoundedRect(x - w / 2, y - h, w, h, 12);
    g.fillStyle(0x3b82f6, 0.85); g.fillRoundedRect(x - w / 2 + 6, y - h + 6, w - 12, h - 12, 8);
    g.fillStyle(0xeff6ff, 0.8); g.fillCircle(x, y - h / 2, 20);
    g.lineStyle(3, 0xeff6ff, 1); g.strokeRoundedRect(x - w / 2, y - h, w, h, 12);
    return g;
  }

  // ─── NPCs ─────────────────────────────────────────────────────────────────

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

  // ─── Monsters ─────────────────────────────────────────────────────────────

  _buildMonsters() {
    this.monsterGroup = this.scene.physics.add.group();
    this.map.monsterSpawns.forEach(s => {
      const key = 'monster_' + s.type;
      if (!this.scene.textures.exists(key)) this._genMonsterTexture(key, s.type);
      const m = this.scene.physics.add.sprite(s.x, this.sy(s.y), key)
        .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setDepth(10);
      m.setData('origin', s.x);
      m.setData('range', s.range);
      m.setData('dir', 1);
      m.setData('alive', true);
      this.monsterGroup.add(m);
      this.monsters.push(m);
    });
    this.scene.physics.add.collider(this.monsterGroup, this.platforms);
  }

  _genMonsterTexture(key, type) {
    const g = this.scene.make.graphics({ x: 0, y: 0, add: false });
    const body = type === 'sproutling' ? 0x66a84a : 0x5a9bd4;
    g.fillStyle(body, 1); g.fillRoundedRect(2, 8, 28, 22, 9);
    g.fillStyle(0xffffff, 1); g.fillCircle(11, 16, 3.5); g.fillCircle(21, 16, 3.5);
    g.fillStyle(0x000000, 1); g.fillCircle(11, 16, 1.6); g.fillCircle(21, 16, 1.6);
    g.fillStyle(0x4d8f3a, 1); g.fillRect(13, 2, 6, 6);
    g.generateTexture(key, 32, 32);
    g.destroy();
  }

  updateMonsters() {
    this.monsters.forEach(m => {
      if (!m.getData('alive') || !m.active) return;
      const origin = m.getData('origin');
      const range = m.getData('range');
      let dir = m.getData('dir');
      m.setVelocityX(40 * dir);
      m.flipX = dir < 0;
      if (m.x > origin + range) dir = -1;
      else if (m.x < origin - range) dir = 1;
      m.setData('dir', dir);
    });
  }

  // ─── Chests ──────────────────────────────────────────────────────────────

  _buildChests() {
    this.map.chests.forEach(c => {
      const x = c.x, y = this.sy(c.y);
      const sp = this.scene.add.sprite(x, y, 'item_chest')
        .setOrigin(0.5, 1).setScale(2.5).setDepth(10);
      this.chests.push({ id: c.id, x, y, sprite: sp, opened: false });
    });
  }

  // ─── Decorations ──────────────────────────────────────────────────────────

  _buildDecorations() {
    this.map.decorations.forEach(d => {
      const x = d.x, y = this.sy(d.y);
      const g = this.scene.add.graphics().setDepth(6);
      if (d.type === 'mushroom') {
        g.fillStyle(0x5c3a1f, 1); g.fillRect(x - 6, y - 40, 12, 40);
        g.fillStyle(0xec4899, 1); g.fillCircle(x, y - 44, 22);
        g.fillStyle(0xffffff, 1); g.fillCircle(x - 8, y - 48, 4); g.fillCircle(x + 8, y - 42, 3);
      } else if (d.type === 'flower') {
        g.fillStyle(0x4d8f3a, 1); g.fillRect(x - 2, y - 26, 4, 26);
        g.fillStyle(0xfde047, 1); g.fillCircle(x, y - 30, 8);
        g.fillStyle(0xffffff, 1); g.fillCircle(x, y - 30, 3);
      } else if (d.type === 'bigtree') {
        g.fillStyle(0x5c3a1f, 1); g.fillRect(x - 18, y - 200, 36, 200);
        g.fillStyle(0x4d8f3a, 1); g.fillCircle(x, y - 220, 90);
        g.fillStyle(0x66a84a, 1); g.fillCircle(x - 42, y - 200, 60); g.fillCircle(x + 42, y - 200, 60);
      }
    });
  }

  _buildForeground() {
    const H = this.H;
    [400, 2200].forEach(x => {
      const g = this.scene.add.graphics().setDepth(15);
      g.fillStyle(0x5c3a1f, 1); g.fillRect(x - 14, H - 120, 28, 120);
      g.fillStyle(0xec4899, 1); g.fillCircle(x, H - 130, 60);
      g.fillStyle(0xffffff, 1); g.fillCircle(x - 18, H - 140, 8); g.fillCircle(x + 18, H - 125, 7);
      g.setScrollFactor(1.05); g.setAlpha(0.85);
    });
    if (!this.scene.reducedMotion) {
      for (let i = 0; i < 12; i++) {
        const p = this.scene.add.circle(
          Phaser.Math.Between(0, this.map.width),
          Phaser.Math.Between(100, H - 200), 3, 0xeff6ff, 0.6
        ).setDepth(14);
        this.scene.tweens.add({
          targets: p, y: p.y - 80, alpha: 0.1,
          duration: 4000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut'
        });
      }
    }
  }
}