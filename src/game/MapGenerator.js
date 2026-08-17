import Phaser from 'phaser';
import { WG_KEYS } from '@/game/assets/whisperingGrove';

/**
 * MapGenerator reads a map data object and constructs the level in a Phaser
 * scene using illustrated image assets. Collision is always invisible and
 * separate from the visible artwork. Reusable across any map.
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

  sy(y) { return this.H - y; }

  tex(key) {
    const t = this.scene.textures.get(key);
    if (!t || t.key === '__MISSING') return null;
    return t.getSourceImage();
  }

  build() {
    this._buildBackground();
    this._buildTrees();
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

  // ─── Parallax background (5 layers) ───────────────────────────────────────

  _addBgLayer(key, scrollFactor, depth, alpha = 1) {
    const src = this.tex(key);
    if (!src) return;
    const scale = Math.max(this.map.width / src.width, this.H / src.height);
    this.scene.add.image(this.map.width / 2, this.H / 2, key)
      .setDisplaySize(src.width * scale, src.height * scale)
      .setDepth(depth).setScrollFactor(scrollFactor).setAlpha(alpha);
  }

  _buildBackground() {
    this._addBgLayer(WG_KEYS.bgFar, 0.15, -10);
    this._addBgLayer(WG_KEYS.bgMid, 0.25, -9);
    this._addBgLayer(WG_KEYS.bgNear, 0.50, -8);
    this._addBgLayer(WG_KEYS.bgNearForeground, 0.80, -7, 0.6);
  }

  // ─── Giant trees (scenery, no collision) ──────────────────────────────────

  _buildTrees() {
    const treeKey = { hollow: WG_KEYS.treeHollow, leafy: WG_KEYS.treeLeafy, stump: WG_KEYS.treeStump };
    (this.map.trees || []).forEach(t => {
      const key = treeKey[t.type];
      if (!key || !this.tex(key)) return;
      this.scene.add.image(t.x, this.sy(t.y), key)
        .setOrigin(0.5, 1).setScale(t.scale || 1).setDepth(t.depth != null ? t.depth : 2);
    });
  }

  // ─── Platforms (invisible collision + visible art) ─────────────────────────

  _buildPlatforms() {
    this.platforms = this.scene.physics.add.staticGroup();
    this.map.platforms.forEach(p => this._addPlatform(p));
  }

  _addPlatform(p) {
    const top = this.sy(p.y);
    const w = p.x2 - p.x1;
    const cx = (p.x1 + p.x2) / 2;
    // Invisible collision surface — thin strip at the grass surface.
    const collisionH = p.type === 'branch' ? 16 : 20;
    const body = this.scene.physics.add.staticImage(cx, top + collisionH / 2, 'pixel')
      .setDisplaySize(w, collisionH).refreshBody().setVisible(false);
    this.platforms.add(body);
    // Visible artwork only.
    if (p.type === 'grass') this._drawGrassPlatform(p, top, w);
    else if (p.type === 'branch') this._drawBranchPlatform(p, top, w);
    else this._drawIslandPlatform(p, top, w); // rock + hidden
  }

  _drawGrassPlatform(p, top, w) {
    const tileW = 128, tileH = 96;
    if (w < 160) { this._drawIslandPlatform(p, top, w); return; }
    this.scene.add.image(p.x1, top, WG_KEYS.platLeft).setOrigin(0, 0).setDisplaySize(tileW, tileH).setDepth(3);
    this.scene.add.image(p.x2 - tileW, top, WG_KEYS.platRight).setOrigin(0, 0).setDisplaySize(tileW, tileH).setDepth(3);
    const midStart = p.x1 + tileW, midW = w - 2 * tileW;
    if (midW > 0 && this.tex(WG_KEYS.platMid)) {
      const src = this.tex(WG_KEYS.platMid);
      const ts = this.scene.add.tileSprite(midStart + midW / 2, top, midW, tileH, WG_KEYS.platMid)
        .setOrigin(0.5, 0).setDepth(3);
      ts.setTileScale(tileW / src.width, tileH / src.height);
    }
  }

  _drawBranchPlatform(p, top, w) {
    const tileW = 128, tileH = 64;
    if (!this.tex(WG_KEYS.platBranch)) return;
    const src = this.tex(WG_KEYS.platBranch);
    const ts = this.scene.add.tileSprite((p.x1 + p.x2) / 2, top, w, tileH, WG_KEYS.platBranch)
      .setOrigin(0.5, 0).setDepth(3);
    ts.setTileScale(tileW / src.width, tileH / src.height);
  }

  _drawIslandPlatform(p, top, w) {
    if (!this.tex(WG_KEYS.platIsland)) return;
    const img = this.scene.add.image((p.x1 + p.x2) / 2, top, WG_KEYS.platIsland)
      .setOrigin(0.5, 0).setDisplaySize(Math.max(w, 96), Math.max(w, 96) * 0.75).setDepth(3);
    if (p.type === 'hidden') img.setAlpha(0.6);
  }

  // ─── Climbables (invisible zone + visible vine/rope) ──────────────────────

  _buildClimbables() {
    this.climbableGroup = this.scene.physics.add.staticGroup();
    this.map.climbables.forEach(c => {
      const top = this.sy(c.y2), bottom = this.sy(c.y1);
      const ch = bottom - top;
      const zone = this.scene.add.zone(c.x, (top + bottom) / 2, 40, ch);
      this.scene.physics.world.enable(zone, Phaser.Physics.Arcade.STATIC_BODY);
      this.climbableGroup.add(zone);
      this._drawClimbable(c, top, bottom, ch);
      this.climbables.push({ ...c, zone });
    });
  }

  _drawClimbable(c, top, bottom, ch) {
    const key = c.type === 'vine' ? WG_KEYS.vine : WG_KEYS.rope;
    const src = this.tex(key);
    if (!src) return;
    const tileH = 120;
    const ts = this.scene.add.tileSprite(c.x, (top + bottom) / 2, 40, ch, key).setDepth(5);
    ts.setTileScale(40 / src.width, tileH / src.height);
  }

  // ─── Portals (glowing image, interaction separate) ────────────────────────

  _buildPortals() {
    this.map.portals.forEach(p => {
      const x = p.x, y = this.sy(p.y);
      const isExit = p.id.includes('exit');
      const key = isExit ? WG_KEYS.portalAmber : WG_KEYS.portalBlue;
      if (this.tex(key)) {
        const img = this.scene.add.image(x, y - 55, key)
          .setDepth(8).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(90, 110).setAlpha(0.95);
        this.scene.tweens.add({ targets: img, scaleX: 1.07, scaleY: 1.07, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.scene.add.text(x, y - 130, isExit ? 'המפה הבאה' : 'כפר', {
        fontSize: '13px', fontFamily: 'Arial', color: '#fde68a', stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(14);
      this.portals.push({ id: p.id, x, y, destination: p.destination });
    });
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

  _monsterKey(type) {
    return {
      slime: WG_KEYS.monSlime, mushroom: WG_KEYS.monMushroom, boar: WG_KEYS.monBoar,
      wisp: WG_KEYS.monWisp, golem: WG_KEYS.monGolem,
    }[type];
  }

  _buildMonsters() {
    this.monsterGroup = this.scene.physics.add.group();
    this.map.monsterSpawns.forEach(s => {
      const key = this._monsterKey(s.type);
      if (!key || !this.tex(key)) return;
      const flying = s.type === 'wisp';
      const m = this.scene.physics.add.sprite(s.x, this.sy(s.y), key)
        .setOrigin(0.5, 1).setScale(s.scale || 2).setCollideWorldBounds(true).setDepth(10);
      if (flying) {
        m.body.setAllowGravity(false);
        m.setOrigin(0.5, 0.5).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.95);
        m.setData('phase', Math.random() * Math.PI * 2);
      } else {
        this.scene.physics.add.collider(m, this.platforms);
      }
      m.setData('origin', s.x);
      m.setData('range', s.range);
      m.setData('dir', 1);
      m.setData('alive', true);
      m.setData('flying', flying);
      m.setData('type', s.type);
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

  // ─── Chests ──────────────────────────────────────────────────────────────

  _buildChests() {
    this.map.chests.forEach(c => {
      const x = c.x, y = this.sy(c.y);
      const sp = this.scene.add.sprite(x, y, 'item_chest')
        .setOrigin(0.5, 1).setScale(2.5).setDepth(10);
      this.chests.push({ id: c.id, x, y, sprite: sp, opened: false });
    });
  }

  // ─── Decorations / props ──────────────────────────────────────────────────

  _buildDecorations() {
    const propMap = {
      mushroom: WG_KEYS.propMushroom, flower: WG_KEYS.propFlower, crystal: WG_KEYS.propCrystal,
      log: WG_KEYS.propLog, bush: WG_KEYS.propBush, fern: WG_KEYS.propFern,
      rock: WG_KEYS.propRock, lantern: WG_KEYS.propLantern, sign: WG_KEYS.propSign,
      stump: WG_KEYS.treeStump,
    };
    const sizes = { mushroom: 48, flower: 40, crystal: 44, log: 90, bush: 70, fern: 60, rock: 60, lantern: 80, sign: 70, stump: 60 };
    this.map.decorations.forEach(d => {
      const key = propMap[d.type];
      if (!key || !this.tex(key)) return;
      const x = d.x, y = this.sy(d.y);
      const img = this.scene.add.image(x, y, key).setOrigin(0.5, 1)
        .setDisplaySize(sizes[d.type], sizes[d.type]).setDepth(6);
      if (d.type === 'flower' && !this.scene.reducedMotion) {
        this.scene.tweens.add({ targets: img, angle: 4, duration: 2000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      if (d.type === 'lantern') {
        this.scene.tweens.add({ targets: img, alpha: { from: 0.85, to: 1 }, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    });
    // Auto-populate platform ends with small props for richness.
    const opts = [WG_KEYS.propMushroom, WG_KEYS.propFlower, WG_KEYS.propFern, WG_KEYS.propCrystal];
    let pi = 0;
    this.map.platforms.forEach(p => {
      if (p.id === 'P1' || p.type === 'hidden' || (p.x2 - p.x1) < 240) return;
      const top = this.sy(p.y);
      [p.x1 + 24, p.x2 - 24].forEach(px => {
        const key = opts[pi % opts.length]; pi++;
        if (!this.tex(key)) return;
        this.scene.add.image(px, top, key).setOrigin(0.5, 1).setDisplaySize(40, 40).setDepth(6);
      });
    });
  }

  // ─── Foreground overlay + ambient effects ────────────────────────────────

  _buildForeground() {
    const src = this.tex(WG_KEYS.bgForeground);
    if (src) {
      const scale = this.map.width / src.width;
      this.scene.add.image(this.map.width / 2, this.H, WG_KEYS.bgForeground)
        .setOrigin(0.5, 1).setDisplaySize(this.map.width, src.height * scale)
        .setDepth(15).setScrollFactor(1.15);
    }
    if (this.scene.reducedMotion) return;

    // Magic dust particles
    for (let i = 0; i < 14; i++) {
      const p = this.scene.add.sprite(
        Phaser.Math.Between(0, this.map.width),
        Phaser.Math.Between(80, this.H - 250), 'fx_shine'
      ).setScale(2).setDepth(14).setAlpha(0.7);
      p.play('shine');
      this.scene.tweens.add({
        targets: p, y: p.y - 70, alpha: 0.15,
        duration: 4000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut'
      });
    }
    // Butterflies
    if (this.tex(WG_KEYS.fxButterfly)) {
      for (let i = 0; i < 5; i++) {
        const b = this.scene.add.sprite(
          Phaser.Math.Between(0, this.map.width), Phaser.Math.Between(120, this.H - 300), WG_KEYS.fxButterfly
        ).setScale(1.5).setDepth(13).setAlpha(0.9);
        this._wander(b);
      }
    }
    // Falling leaves
    if (this.tex(WG_KEYS.fxLeaf)) {
      for (let i = 0; i < 10; i++) this._fallingLeaf();
    }
  }

  _wander(b) {
    this.scene.tweens.add({
      targets: b,
      x: b.x + Phaser.Math.Between(-220, 220),
      y: b.y + Phaser.Math.Between(-70, 70),
      duration: 5000 + Math.random() * 3000,
      ease: 'Sine.inOut',
      onComplete: () => { b.flipX = !b.flipX; this._wander(b); }
    });
  }

  _fallingLeaf() {
    const l = this.scene.add.sprite(
      Phaser.Math.Between(0, this.map.width), -50, WG_KEYS.fxLeaf
    ).setScale(1.5).setDepth(13).setAlpha(0.7);
    const fall = () => {
      l.x = Phaser.Math.Between(0, this.map.width);
      l.y = -50;
      this.scene.tweens.add({
        targets: l, y: this.H + 50, x: l.x + Phaser.Math.Between(-160, 160), angle: 360,
        duration: 8000 + Math.random() * 4000, onComplete: fall
      });
    };
    fall();
  }
}