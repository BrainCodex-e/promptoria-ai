import Phaser from 'phaser';
import { WG_KEYS } from '@/game/assets/whisperingGrove';

/**
 * MapGenerator builds the level from a data object using the ILLUSTRATED image
 * assets (backgrounds, platform tiles, chroma-keyed trees/props/vines, portals,
 * monsters). Visual assets are NOT replaced or simplified here.
 *
 * Collision is surgically separated from the artwork:
 *  - Each platform gets a THIN (8px) invisible collision surface at the grass
 *    top, not the full image bounding box.
 *  - The main ground is solid; elevated platforms are ONE-WAY (jump up through,
 *    land on top, drop through with down+jump) — handled in MapScene.
 *  - `this.Hbot` adds a margin below the ground so the camera can frame the
 *    ground higher on screen; the gap is filled with a dirt body so no empty
 *    space shows.
 *
 * Explicit depth layers (render order):
 *  backgrounds 0-6 · trees 10 · platform art 20 · climbables 21 · portals 22 ·
 *  props 25 · monsters/NPC/chests 30 · player 35 · foreground 40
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

  // ─── Parallax background (tiled illustrated images) ──────────────────────

  _addBgLayer(key, scrollFactor, depth, tileScale = 0.5, alpha = 1) {
    if (!this.tex(key)) return;
    const ts = this.scene.add.tileSprite(this.map.width / 2, this.H / 2, this.map.width, this.Hbot, key)
      .setDepth(depth).setScrollFactor(scrollFactor).setAlpha(alpha);
    ts.setTileScale(tileScale, tileScale);
  }

  _buildBackground() {
    this._addBgLayer(WG_KEYS.bgFar, 0.15, 0, 0.5);
    this._addBgLayer(WG_KEYS.bgMid, 0.25, 2, 0.55);
    this._addBgLayer(WG_KEYS.bgNear, 0.50, 4, 0.6);
    this._addBgLayer(WG_KEYS.bgNearForeground, 0.80, 6, 0.6, 0.6);
  }

  // ─── Giant background trees (scenery, NO collision) ─────────────────────

  _buildTrees() {
    const treeKey = { hollow: WG_KEYS.treeHollow, leafy: WG_KEYS.treeLeafy };
    (this.map.trees || []).forEach(t => {
      const key = treeKey[t.type];
      const src = this.tex(key);
      if (!src) return;
      const h = t.height || 360;
      const w = h * (src.width / src.height);
      this.scene.add.image(t.x, this.sy(t.y), key)
        .setOrigin(0.5, 1).setDisplaySize(w, h).setDepth(10);
    });
  }

  // ─── Platforms: thin one-way collision + illustrated art ──────────────────

  _buildPlatforms() {
    this.platforms = this.scene.physics.add.staticGroup();
    this.map.platforms.forEach(p => this._addPlatform(p));
  }

  _addPlatform(p) {
    const top = this.sy(p.y);
    const w = p.x2 - p.x1;
    const cx = (p.x1 + p.x2) / 2;
    const isGround = p.id === 'P1';
    // Thin collision surface at the grass top. Ground is solid; elevated are one-way.
    const collisionH = 8;
    const body = this.scene.physics.add.staticImage(cx, top + collisionH / 2, 'pixel')
      .setDisplaySize(w, collisionH).refreshBody().setVisible(false);
    body.setData('solid', isGround);
    this.platforms.add(body);

    if (p.type === 'grass') this._drawGrassPlatform(p, top, w, isGround);
    else if (p.type === 'branch') this._drawBranchPlatform(p, top, w);
    else this._drawIslandPlatform(p, top, w);
  }

  _drawGrassPlatform(p, top, w, isGround) {
    const tileW = 128, tileH = 96;
    if (w < 160) { this._drawIslandPlatform(p, top, w); return; }
    // Fill below the ground tiles down to the world bottom (camera margin) so
    // no empty space appears under the ground. This is NOT the platform art.
    if (isGround) {
      const fill = this.scene.add.graphics().setDepth(19);
      fill.fillStyle(0x5c4033, 1);
      fill.fillRect(p.x1, top + tileH, w, this.Hbot - (top + tileH));
      fill.fillStyle(0x3d2a20, 1);
      fill.fillRect(p.x1, this.Hbot - 40, w, 40);
    }
    if (this.tex(WG_KEYS.platLeft))
      this.scene.add.image(p.x1, top, WG_KEYS.platLeft).setOrigin(0, 0).setDisplaySize(tileW, tileH).setDepth(20);
    if (this.tex(WG_KEYS.platRight))
      this.scene.add.image(p.x2 - tileW, top, WG_KEYS.platRight).setOrigin(0, 0).setDisplaySize(tileW, tileH).setDepth(20);
    const midStart = p.x1 + tileW, midW = w - 2 * tileW;
    if (midW > 0 && this.tex(WG_KEYS.platMid)) {
      const src = this.tex(WG_KEYS.platMid);
      const ts = this.scene.add.tileSprite(midStart + midW / 2, top, midW, tileH, WG_KEYS.platMid)
        .setOrigin(0.5, 0).setDepth(20);
      ts.setTileScale(tileW / src.width, tileH / src.height);
    }
  }

  _drawBranchPlatform(p, top, w) {
    if (!this.tex(WG_KEYS.platBranch)) return;
    const tileW = 128, tileH = 64;
    const src = this.tex(WG_KEYS.platBranch);
    const ts = this.scene.add.tileSprite((p.x1 + p.x2) / 2, top, w, tileH, WG_KEYS.platBranch)
      .setOrigin(0.5, 0).setDepth(20);
    ts.setTileScale(tileW / src.width, tileH / src.height);
  }

  _drawIslandPlatform(p, top, w) {
    if (!this.tex(WG_KEYS.platIsland)) return;
    const img = this.scene.add.image((p.x1 + p.x2) / 2, top, WG_KEYS.platIsland)
      .setOrigin(0.5, 0).setDisplaySize(Math.max(w, 96), Math.max(w, 96) * 0.75).setDepth(20);
    if (p.type === 'hidden') img.setAlpha(0.6);
  }

  // ─── Climbables (invisible zone + illustrated vine/rope) ────────────────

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
    const ts = this.scene.add.tileSprite(c.x, (top + bottom) / 2, 40, ch, key).setDepth(21);
    ts.setTileScale(40 / src.width, tileH / src.height);
  }

  // ─── Portals (illustrated, additive glow) ────────────────────────────────

  _buildPortals() {
    this.map.portals.forEach(p => {
      const x = p.x, y = this.sy(p.y);
      const isExit = p.id.includes('exit');
      const key = isExit ? WG_KEYS.portalAmber : WG_KEYS.portalBlue;
      if (this.tex(key)) {
        const img = this.scene.add.image(x, y - 55, key)
          .setDepth(22).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(90, 110).setAlpha(0.95);
        this.scene.tweens.add({ targets: img, scaleX: 1.07, scaleY: 1.07, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.scene.add.text(x, y - 130, isExit ? 'המפה הבאה' : 'כפר', {
        fontSize: '13px', fontFamily: 'Arial', color: '#fde68a', stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(22);
      this.portals.push({ id: p.id, x, y, destination: p.destination });
    });
  }

  // ─── NPCs ───────────────────────────────────────────────────────────────

  _buildNPCs() {
    this.map.npcs.forEach(n => {
      const x = n.x, y = this.sy(n.y);
      const sp = this.scene.add.sprite(x, y - 60, 'creature_bee')
        .setOrigin(0.5, 1).setScale(3).setDepth(30);
      sp.play('bee_fly');
      const icon = this.scene.add.sprite(x, y - 150, 'fx_exclamation').setScale(2.5).setDepth(30);
      icon.play('exclaim');
      this.scene.add.text(x, y - 174, n.name, {
        fontSize: '16px', fontFamily: 'Arial', color: '#fde68a',
        stroke: '#2d1b4e', strokeThickness: 4
      }).setOrigin(0.5).setDepth(30);
      if (!this.scene.reducedMotion) {
        this.scene.tweens.add({ targets: sp, y: sp.y - 6, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
      this.npcs.push({ id: n.id, x, y, npcKey: n.npcKey, name: n.name });
    });
  }

  // ─── Monsters ───────────────────────────────────────────────────────────

  _monsterKey(type) {
    if (type === 'wisp') return WG_KEYS.monWisp;   // generated, additive glow
    if (type === 'boar') return 'npc_boar';        // existing transparent sprite
    return 'creature_snail';                       // slime / mushroom / golem placeholder
  }

  _buildMonsters() {
    this.monsterGroup = this.scene.physics.add.group();
    this.map.monsterSpawns.forEach(s => this._createMonster(s));
  }

  _createMonster(s, opts = {}) {
    const flying = s.type === 'wisp';
    const key = this._monsterKey(s.type);
    if (!this.tex(key)) return null;
    const m = this.scene.physics.add.sprite(s.x, this.sy(s.y), key)
      .setOrigin(0.5, 1).setCollideWorldBounds(true).setDepth(30);
    if (flying) {
      const src = this.tex(key);
      const h = s.height || 60;
      m.setOrigin(0.5, 0.5).setDisplaySize(h * src.width / src.height, h);
      m.body.setAllowGravity(false);
      m.setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.95);
      m.setData('phase', Math.random() * Math.PI * 2);
    } else {
      m.setScale(opts.scale || s.scale || 2);
      this.scene.physics.add.collider(m, this.platforms);
      const anim = s.type === 'boar' ? 'boar_idle' : 'snail_walk';
      if (this.scene.anims.exists(anim)) m.play(anim);
    }
    m.setData('origin', s.x); m.setData('range', s.range); m.setData('dir', 1);
    m.setData('alive', true); m.setData('flying', flying); m.setData('type', s.type);
    m.setData('hp', opts.hp || 1);
    m.setData('baseScale', opts.scale || s.scale || 2);
    m.setData('spawn', opts.respawnable === false ? null : s);
    m.setData('elite', !!opts.elite);
    this.monsterGroup.add(m);
    this.monsters.push(m);
    return m;
  }

  // Respawn a normal monster at its spawn point after it is defeated, so kill
  // objectives stay achievable. Elite monsters are NOT respawned.
  respawn(s) { if (s) this._createMonster(s); }

  // Spawn the elite boss at a world position. Returns the sprite.
  spawnElite(x, y) {
    return this._createMonster({ x, y: this.H - y, type: 'slime', range: 120, scale: 4 }, { hp: 4, scale: 4, elite: true, respawnable: false });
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
      // Snail-based sprites (slime/mushroom/golem) face LEFT by default — flip
      // when moving RIGHT. Boar faces right by default — flip when moving left.
      const facesLeft = m.getData('type') !== 'boar';
      m.flipX = facesLeft ? dir > 0 : dir < 0;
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
        .setOrigin(0.5, 1).setScale(2.5).setDepth(30);
      this.chests.push({ id: c.id, x, y, sprite: sp, opened: false });
    });
  }

  // ─── Decorations / props (no collision) ──────────────────────────────────

  _buildDecorations() {
    const propMap = {
      mushroom: WG_KEYS.propMushroom, fern: WG_KEYS.propFern,
      bush: WG_KEYS.propBush, rock: WG_KEYS.propRock,
    };
    const sizes = { mushroom: 48, fern: 60, bush: 70, rock: 60 };
    this.map.decorations.forEach(d => {
      const key = propMap[d.type];
      if (!key || !this.tex(key)) return;
      const x = d.x, y = this.sy(d.y);
      this.scene.add.image(x, y, key).setOrigin(0.5, 1)
        .setDisplaySize(sizes[d.type], sizes[d.type]).setDepth(25);
    });
    const opts = [WG_KEYS.propMushroom, WG_KEYS.propFern, WG_KEYS.propBush, WG_KEYS.propRock];
    let pi = 0;
    this.map.platforms.forEach(p => {
      if (p.id === 'P1' || p.type === 'hidden' || (p.x2 - p.x1) < 240) return;
      const top = this.sy(p.y);
      [p.x1 + 24, p.x2 - 24].forEach(px => {
        const key = opts[pi % opts.length]; pi++;
        if (!this.tex(key)) return;
        this.scene.add.image(px, top, key).setOrigin(0.5, 1).setDisplaySize(40, 40).setDepth(25);
      });
    });
  }

  // ─── Foreground particles ───────────────────────────────────────────────

  _buildForeground() {
    if (this.scene.reducedMotion) return;
    for (let i = 0; i < 14; i++) {
      const p = this.scene.add.sprite(
        Phaser.Math.Between(0, this.map.width),
        Phaser.Math.Between(80, this.H - 250), 'fx_shine'
      ).setScale(1.5).setDepth(40).setAlpha(0.7);
      p.play('shine');
      this.scene.tweens.add({
        targets: p, y: p.y - 70, alpha: 0.15,
        duration: 4000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: 'Sine.inOut'
      });
    }
  }
}