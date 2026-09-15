import Phaser from 'phaser';
import { regions, finalRegion } from '@/lib/gameData';
import { input, resetInput } from '../inputState';
import { gameEvents } from '../gameEvents';
import { buildMachineBackground, buildMachineGround, buildMachinePortal, buildMachineEnemies, updateMachineEnemies } from '../machineWorld';
import { attackReachFor, bossAttackConnects, createPlayer, facePlayer, playCharacterAttack, playPlayerState, setPlayerCrouching, syncPlayerVisuals } from '../playerCharacter';
import { BOSS_CLAIMS, STAGE1_FACT_ITEMS, STAGE3_RAG_FRAGMENTS, arrangeBossSources, isStage6PlacementCorrect, shuffleStage6Tasks, stage6GateForPosition } from '@/lib/stages';
import { damagePlayer, setupPlayerHealth, syncPlayerHealth } from '../playerHealth';
import { shouldOpenStage4Lab } from '../regionFlow';

const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 580;
const NPC_SPRITES = ['creature_snail', 'creature_bee', 'npc_boar'];
const NPC_ANIMS = ['snail_walk', 'bee_fly', 'boar_idle'];
const STAGE_BACKGROUNDS = {
  stage2: ['stage2_bg', 610],
  stage3: ['stage3_bg', 676],
  stage4: ['stage4_bg', 770],
  stage5: ['stage5_bg', 720],
  stage6: ['stage6_bg', 720],
  boss: ['boss_bg', 720],
};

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
    this._lastNPC = this._lastReturn = this._lastConsole = null;
    this._lastStage5Object = this._lastStage6Object = this._lastBossPedestal = null;
    this.enemies = [];
    this.stage3Hazards = this.stage3Energy = this.bossProjectiles = null;
    this.stage4LabOpened = false;
  }

  create() {
    resetInput();
    this.physics.world.resume();
    const all = [...regions, finalRegion];
    this.region = all.find(r => r.id === this.regionId) || all[0];
    const idx = all.indexOf(this.region);
    this.theme = THEMES[this.regionId] || THEMES.machines;
    this.facing = 1;
    this.isBoss = this.regionId === 'boss';
    this.isStage = this.isBoss || !!(this.regionId && this.regionId.startsWith('stage'));
    this.registry.set('activeScene', 'Region');

    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setZoom(1.3);
    this.cameras.main.setRoundPixels(true);

    if (this.isBoss) {
      this._buildBossArena();
    } else if (this.regionId === 'stage1') {
      this._buildMachineWorld();
    } else if (this.isStage) {
      this._buildStageWorld();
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
    if (this.isStage) {
      setupPlayerHealth(this, this.regionId);
      this._wireStageDamage();
    }

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,E,S,SPACE');
    this.input.keyboard.on('keydown-E', () => this._tryInteract());
    this.input.keyboard.on('keydown-UP', () => this._tryReturn());
    this.input.keyboard.on('keydown-S', () => this._attack());
    this.input.keyboard.on('keydown-J', () => this._attack());

    if (this.isStage) {
      this.events.once('shutdown', () => { if (!this.retrying) gameEvents.emit('machineExit'); });
    }

    if (this.isStage) { this.cameras.main.setZoom(1.0); }
    else { this.cameras.main.startFollow(this.player, true, 0.1, 0.1, 0, 40); }
    this.events.on('resume', resetInput);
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
    this.player = createPlayer(this, 300, GROUND_Y, { avatar: this.avatar, scale: 2, depth: 12 });
    this.dustSprite = this.add.sprite(this.player.x, this.player.y, 'fx_walk_dust')
      .setScale(2).setDepth(11).setAlpha(0);
  }

  // ── Machine World (futuristic visual layer for the "machines" region) ──────
  _buildMachineWorld() {
    buildMachineBackground(this, 'stage1_bg', 676);
    this.platforms = this.physics.add.staticGroup();
    buildMachineGround(this, this.platforms);
    this.returnPortal = buildMachinePortal(this);
    this._buildPlayer();
    this.physics.add.collider(this.player, this.platforms);
    // The briefing already happened in the hub. The player spawns on the ground
    // ready to fight, enemies are live immediately, and controls are unlocked.
    this.player.y = 600; // align feet with the machine ground collider
    this.enemies = buildMachineEnemies(this);
    this.enemies.forEach(e => this.physics.add.collider(e.sprite, this.platforms));
    this.factDrops = this.physics.add.group();
    this.physics.add.collider(this.factDrops, this.platforms);
    this.physics.add.overlap(this.player, this.factDrops, (_player, drop) => this._collectFact(drop));
    this.kills = 0;
    this.factsCollected = 0;
    this.questState = 'active';
    this.locked = false;
    this.attacking = false;
    this.attackCooldown = 0;
    // Tell Home to flip gameState → "playing" (a safe fallback: even if the React
    // state was left in "transition", the mission is now live and controllable).
    gameEvents.emit('machineReady');
  }

  // ── Stage worlds ──────────────────────────────────────────────────────────
  // The player walks to the console and presses E to open the stage puzzle
  // (handled by the React StageQuest overlay). No combat; the freeze-safe
  // machineContinue → Town flow is reused to return to the hub.
  _buildStageWorld() {
    buildMachineBackground(this, ...STAGE_BACKGROUNDS[this.regionId]);
    this.platforms = this.physics.add.staticGroup();
    buildMachineGround(this, this.platforms);
    this._buildReturnPortal();
    this._buildPlayer();
    this.physics.add.collider(this.player, this.platforms);
    this.player.y = 600; // align feet with the machine ground collider
    if (this.regionId === 'stage3') this._buildStage3JumpQuest();
    if (this.regionId === 'stage5') this._buildStage5Temple();
    else if (this.regionId === 'stage6') this._buildStage6Arena();
    else this._buildConsole(this.regionId === 'stage3' ? 1640 : 1000);
    this.questState = 'active';
    this.locked = false;
    this.attacking = false;
    this.attackCooldown = 0;
    gameEvents.emit('machineReady');
  }

  _stageAccent() {
    const map = { stage2: 0xfacc15, stage3: 0x22c55e, stage4: 0xa855f7, stage5: 0x06b6d4, stage6: 0xf59e0b };
    return map[this.regionId] || 0x00f2ff;
  }

  _buildConsole(x = 1000) {
    const y = GROUND_Y;
    const accent = this._stageAccent();
    const g = this.add.container(x, y - 42).setDepth(8);
    g.add(this.add.ellipse(0, 45, 88, 18, 0x06121f, 0.6));
    g.add(this.add.rectangle(0, 28, 76, 22, 0x26384d).setStrokeStyle(3, accent, 0.8));
    g.add(this.add.rectangle(0, -12, 62, 70, 0x172033).setStrokeStyle(4, 0x94a3b8));
    g.add(this.add.rectangle(0, -18, 48, 38, 0x06121f).setStrokeStyle(3, accent));
    g.add(this.add.rectangle(0, -18, 20, 20, accent, 0.9).setAngle(45).setStrokeStyle(2, 0xffffff, 0.8));
    g.add(this.add.circle(0, -18, 5, 0xffffff, 0.9));
    this.console = { x, y };
    this.add.text(x, y - 104, 'קונסולה', { fontSize: '14px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(10);
    this.add.text(x, y - 122, 'לחצו E', { fontSize: '12px', fontFamily: 'Arial', color: '#fde68a', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(10).setAlpha(0.8);
    if (!this.reducedMotion) this.tweens.add({ targets: g, alpha: { from: 1, to: 0.82 }, duration: 1100, yoyo: true, repeat: -1 });
  }

  _buildStage3JumpQuest() {
    const defs = [[420, 500, 150], [650, 410, 140], [880, 330, 150], [1110, 410, 150], [1360, 330, 150]];
    defs.forEach(([x, y, width]) => {
      const art = this.add.container(x, y).setDepth(7);
      art.add(this.add.rectangle(0, 7, width, 28, 0x172033).setStrokeStyle(3, 0x86efac));
      art.add(this.add.rectangle(0, -5, width - 8, 7, 0xd4a017));
      for (let dx = -width / 2 + 24; dx < width / 2; dx += 34) art.add(this.add.line(0, 0, dx, -7, dx, 18, 0x64748b).setLineWidth(2));
      const body = this.physics.add.staticImage(x, y, 'pixel').setDisplaySize(width, 22).setVisible(false).refreshBody();
      this.platforms.add(body);
    });
    this.stage3Collected = [];
    this.stage3Safe = { x: 300, y: 600 };
    this.stage3SafePoints = [[300, 600], [420, 489], [650, 399], [880, 319], [1110, 399], [1360, 319]];
    this.stage3Fragments = this.physics.add.group({ allowGravity: false, immovable: true });
    [[420, 460], [880, 290], [1360, 290]].forEach(([x, y], index) => {
      const fragment = this.stage3Fragments.create(x, y, 'item_key', 0).setScale(2.8).setDepth(12);
      fragment.fragmentIndex = index;
      fragment.play('key_spin');
    });
    this.physics.add.overlap(this.player, this.stage3Fragments, (_player, fragment) => this._collectStage3Fragment(fragment));

    this.stage3Hazards = this.physics.add.staticGroup();
    [535, 765, 1240].forEach(x => {
      const art = this.add.graphics().setDepth(9).fillStyle(0x3f0712, 1);
      art.fillRoundedRect(x - 48, 596, 96, 10, 4);
      art.fillStyle(0xfb7185, 1);
      for (let dx = -42; dx < 42; dx += 21) art.fillTriangle(x + dx, 600, x + dx + 10, 570, x + dx + 20, 600);
      this.stage3Hazards.add(this.physics.add.staticImage(x, 585, 'pixel').setDisplaySize(84, 30).setVisible(false).refreshBody());
    });

    this.stage3Energy = this.physics.add.group({ allowGravity: false, immovable: true });
    [[770, 470, 120, 0], [1160, 300, 0, 120]].forEach(([x, y, dx, dy]) => {
      const orb = this.stage3Energy.create(x, y, 'item_gem', 0).setScale(3.2).setTint(0xfb7185).setDepth(12).play('gem_spin');
      this.tweens.add({ targets: orb, x: x + dx, y: y + dy, duration: this.registry.get('assist:stage3') ? 2400 : 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });

    this.enemies = [[650, 399], [1110, 399]].map(([x, y]) => {
      const sprite = this.physics.add.sprite(x, y, 'creature_snail').setOrigin(0.5, 1).setScale(1.7).setDepth(11).play('snail_walk');
      sprite.body.setSize(40, 28).setOffset(4, 4);
      this.physics.add.collider(sprite, this.platforms);
      return { sprite, x0: x, range: 38, dir: 1, hp: 1, alive: true, baseScale: 1.7 };
    });
  }

  _buildStage5Temple() {
    this.stage5Phase = 'scan';
    this.stage5SwitchOrder = Math.random() < 0.5 ? ['cyan', 'gold'] : ['gold', 'cyan'];
    this.stage5SwitchesDone = [];
    this.stage5Objects = [
      this._stage5Object('scan', 430, 'מסוף סריקה', 0x22d3ee),
      this._stage5Object('cyan', 800, 'מתג תכלת', 0x22d3ee),
      this._stage5Object('gold', 990, 'מתג זהב', 0xfacc15),
      this._stage5Object('exit', 1600, 'אימות יציאה', 0x86efac),
    ];
    this.stage5Objects.slice(1).forEach(object => object.art.setAlpha(0.35));

    this.stage5Path = [520, 570, 620].map((x, index) => {
      const art = this.add.rectangle(x, 566, 40, 12, 0x22d3ee, 0).setDepth(8);
      return { art, x, index };
    });
    this.stage5Gate1 = this._stage5Gate(670);
    this.stage5Gate2 = this._stage5Gate(1080);

    const guard = this.physics.add.sprite(1160, GROUND_Y, 'creature_snail').setOrigin(0.5, 1).setScale(1.8).setDepth(11).play('snail_walk');
    guard.body.setSize(40, 28).setOffset(4, 4);
    this.physics.add.collider(guard, this.platforms);
    this.enemies = [{ sprite: guard, x0: 1160, range: 55, dir: 1, hp: 1, alive: true, baseScale: 1.8 }];

    this.stage5Plate = this.add.rectangle(1270, 574, 90, 12, 0xfacc15).setStrokeStyle(3, 0xfef08a).setDepth(9);
    const plateZone = this.physics.add.staticImage(1270, 568, 'pixel').setDisplaySize(90, 24).setVisible(false).refreshBody();
    this.physics.add.overlap(this.player, plateZone, () => this._activateStage5Bridge());
    this.stage5BridgeGate = this._stage5Gate(1460, 0xf97316);
    gameEvents.emit('stage5Progress', { step: 0, instruction: 'לכו ימינה אל מסוף הסריקה ולחצו E.', message: 'המטרה: לבקש מה־AI הצעה לנתיב ואז לבדוק אותה בעצמכם.' });
  }

  _stage5Object(id, x, label, color) {
    const art = this.add.container(x, GROUND_Y - 48).setDepth(10);
    art.add(this.add.ellipse(0, 48, 76, 16, 0x06121f, 0.55));
    art.add(this.add.rectangle(0, 32, 70, 20, 0x26384d).setStrokeStyle(3, color));
    art.add(this.add.rectangle(0, -5, 54, 62, 0x172033).setStrokeStyle(4, color));
    art.add(this.add.rectangle(0, -10, 26, 26, color, 0.9).setAngle(45).setStrokeStyle(2, 0xffffff, 0.75));
    art.add(this.add.circle(0, -10, 6, 0xffffff, 0.9));
    art.add(this.add.text(0, -65, label, { fontSize: '16px', fontFamily: 'Arial', color: '#ffffff', stroke: '#06121f', strokeThickness: 4 }).setOrigin(0.5));
    return { id, x, art };
  }

  _stage5Gate(x, color = 0x22d3ee) {
    const art = this.add.container(x, 420).setDepth(10);
    art.add(this.add.rectangle(0, 0, 18, 320, 0x06121f, 0.72).setStrokeStyle(3, color));
    for (let y = -125; y <= 125; y += 50) art.add(this.add.rectangle(0, y, 22, 22, color, 0.85).setAngle(45).setStrokeStyle(2, 0xffffff, 0.7));
    const body = this.physics.add.staticImage(x, 420, 'pixel').setDisplaySize(24, 320).setVisible(false).refreshBody();
    this.physics.add.collider(this.player, body);
    return { art, body };
  }

  _openStage5Gate(gate) {
    if (!gate?.body.active) return;
    gate.body.destroy();
    this.tweens.add({ targets: gate.art, alpha: 0, duration: 250, onComplete: () => gate.art.destroy() });
    this._playCue('switch');
  }

  _touchStage5Path(index) {
    if (this.stage5Phase !== 'path' || index !== (this.stage5PathDone || 0)) return;
    this.stage5Path[index].art.setFillStyle(0x86efac, 0.95);
    this.stage5PathDone = index + 1;
    if (this.stage5PathDone === this.stage5Path.length) {
      this.stage5Phase = 'switches';
      this.stage5Objects[1].art.setAlpha(1); this.stage5Objects[2].art.setAlpha(1);
      this._openStage5Gate(this.stage5Gate1);
      const order = this.stage5SwitchOrder.map(id => id === 'cyan' ? 'מתג התכלת' : 'מתג הזהב').join(' ואחריו ');
      gameEvents.emit('stage5Progress', { step: 1, instruction: `גשו אל ${order}, ולחצו E ליד כל אחד.`, message: 'ה־AI הציע סדר. אתם בודקים אם הוא באמת פותח את השער.' });
    }
  }

  _activateStage5Bridge() {
    if (this.stage5Phase !== 'bridge' || this.stage5BridgeActive) return;
    this.stage5BridgeActive = true;
    this.stage5Objects[3].art.setAlpha(1);
    this._openStage5Gate(this.stage5BridgeGate);
    gameEvents.emit('stage5Progress', { step: 3, instruction: 'הגשר פתוח ל־8 שניות: רוצו ימינה ועברו את היציאה הירוקה.', message: 'אתם בודקים בעולם האמיתי שהיציאה שהוצעה באמת עובדת.' });
    this.stage5BridgeTimer = this.time.delayedCall(8000, () => {
      if (this.stage5Phase !== 'bridge') return;
      this.stage5BridgeActive = false;
      this.stage5BridgeGate = this._stage5Gate(1460, 0xf97316);
      gameEvents.emit('stage5Progress', { step: 3, instruction: 'חזרו ללוח הזהב, דרכו עליו ואז רוצו ימינה.', message: 'הזמן נגמר — אפשר לבדוק ולנסות שוב.' });
    });
  }

  _interactStage5(object) {
    if (object.id === 'scan' && this.stage5Phase === 'scan') {
      this.stage5Phase = 'path'; this.stage5PathDone = 0;
      this.stage5Path.forEach(({ art }) => art.setFillStyle(0x22d3ee, 0.85));
      this._floatText(object.x, 460, 'ה־AI הציע נתיב — עכשיו בדקו ועברו בו', '#67e8f9');
      gameEvents.emit('stage5Progress', { step: 0, instruction: 'לכו ימינה ועברו לפי הסדר על שלוש האבנים התכולות.', message: 'ה־AI סימן נתיב אפשרי. המעבר שלכם בודק שההצעה בטוחה.' });
      return;
    }
    if (['cyan', 'gold'].includes(object.id) && this.stage5Phase === 'switches') {
      const expected = this.stage5SwitchOrder[this.stage5SwitchesDone.length];
      if (object.id !== expected) {
        this.stage5SwitchesDone = [];
        this.stage5Objects[1].art.setAlpha(1); this.stage5Objects[2].art.setAlpha(1);
        damagePlayer(this, object.x);
        const order = this.stage5SwitchOrder.map(id => id === 'cyan' ? 'מתג התכלת' : 'מתג הזהב').join(' ואחריו ');
        gameEvents.emit('stage5Progress', { step: 1, instruction: `נסו שוב: גשו אל ${order}, ולחצו E ליד כל אחד.`, message: 'הסדר לא התאים. טעות היא סימן לעצור, לבדוק ולתקן.' });
        return;
      }
      this.stage5SwitchesDone.push(object.id); object.art.setAlpha(0.5); this._playCue('switch');
      if (this.stage5SwitchesDone.length === 2) {
        this.stage5Phase = 'guard'; this._openStage5Gate(this.stage5Gate2);
        gameEvents.emit('stage5Progress', { step: 2, instruction: 'התקרבו לשומר ולחצו J או S כדי לתקוף.', message: 'ההצעה פתחה את הדרך, אבל אתם אלה שמחליטים ופועלים.' });
      }
      return;
    }
    if (object.id === 'exit' && this.stage5Phase === 'bridge' && this.stage5BridgeActive) {
      this._completeStage5Temple();
    }
  }

  _completeStage5Temple() {
    if (this.stage5Phase !== 'bridge' || !this.stage5BridgeActive) return;
    this.stage5Phase = 'review';
    this.stage5BridgeTimer?.remove(false);
    gameEvents.emit('stage5Progress', { step: 4, instruction: 'ענו על שלוש שאלות הסיכום בעזרת ↑↓ ו־Enter.', message: 'עברתם את הדרך. עכשיו הראו מי עשה מה בשיתוף הפעולה.' });
    gameEvents.emit('stage5Review');
  }

  _buildStage6Arena() {
    this.stage6Done = 0;
    this.stage6Gates = [
      this._stage6Gate('ai', 250, 'AI יכול לעזור', 0x22d3ee),
      this._stage6Gate('human', 1550, 'החלטה אנושית', 0xfacc15),
    ];
    this.stage6Crystals = shuffleStage6Tasks().map((task, index) => {
      const x = 500 + index * 175;
      const sprite = this.add.sprite(x, GROUND_Y - 42, 'item_gem', index % 5).setScale(3).setDepth(12).play('gem_spin');
      const number = this.add.text(x, GROUND_Y - 92, '?', { fontSize: '22px', fontFamily: 'Arial', fontStyle: 'bold', color: '#ffffff', stroke: '#06121f', strokeThickness: 5 }).setOrigin(0.5).setDepth(13);
      return { id: task.id, task, x, homeX: x, sprite, number, placed: false };
    });
    this.stage6Seal = this._stage6Gate('seal', 900, 'חותם הסיום', 0x86efac);
    this.stage6Seal.art.setVisible(false);
    gameEvents.emit('stage6Progress', { completed: 0, message: 'גשו לגביש, קראו את המשימה ולחצו E כדי להרים.' });
  }

  _buildBossArena() {
    buildMachineBackground(this, ...STAGE_BACKGROUNDS.boss);
    this.platforms = this.physics.add.staticGroup();
    buildMachineGround(this, this.platforms);
    this._buildReturnPortal();
    this._buildPlayer();
    this.physics.add.collider(this.player, this.platforms);
    this.player.setPosition(280, 600);
    this.boss = this.add.image(1470, GROUND_Y + 10, 'boss_guardian').setOrigin(0.5, 1).setDisplaySize(310, 285).setDepth(12);
    this.bossShield = this.add.circle(this.boss.x, GROUND_Y - 125, 165, 0x7c3aed, 0.22).setStrokeStyle(8, 0xc084fc, 0.9).setDepth(13);
    this.add.text(this.boss.x, 42, 'שומר ההזיות', { fontSize: '26px', fontFamily: 'Arial', fontStyle: 'bold', color: '#f5d0fe', stroke: '#1e1035', strokeThickness: 6 }).setOrigin(0.5).setDepth(30);
    this.bossBarBack = this.add.rectangle(this.boss.x, 78, 360, 24, 0x160b24).setStrokeStyle(4, 0xf5d0fe).setDepth(30);
    this.bossBar = this.add.rectangle(this.boss.x - 176, 78, 352, 16, 0xef4444).setOrigin(0, 0.5).setDepth(31);
    this.bossHealth = 9;
    this.bossPhase = 0;
    this.bossAnswerOffset = Math.floor(Math.random() * 3);
    this.bossClaims = Phaser.Utils.Array.Shuffle([...BOSS_CLAIMS]).slice(0, 3);
    this.bossProjectiles = this.physics.add.group({ allowGravity: false, immovable: true });
    this.bossPedestals = [];
    this.questState = 'active'; this.locked = true; this.attacking = false; this.attackCooldown = 0;
    gameEvents.emit('machineReady');
    gameEvents.emit('bossInstructions');
  }

  startBossFight() {
    if (this.bossStarted) return;
    this.bossStarted = true;
    this.locked = false;
    this._startBossPhase();
    this.bossProjectileTimer = this.time.addEvent({
      delay: this.registry.get('assist:boss') ? 3800 : 3000,
      loop: true,
      callback: () => this._telegraphBossProjectile(),
    });
  }

  _startBossPhase() {
    this.locked = true;
    this.bossReading = true;
    this.bossShielded = true;
    this.bossHitsThisPhase = 0;
    this.bossPhaseGraceUntil = this.time.now + 1200;
    this.bossShield.setVisible(true).setAlpha(1);
    (this.bossPedestals || []).forEach(pedestal => pedestal.art.destroy());
    const claim = this.bossClaims[this.bossPhase];
    const reliableIndex = (this.bossAnswerOffset + this.bossPhase) % 3;
    const sources = arrangeBossSources(claim.sources, reliableIndex).map(([text, reliable]) => ({ text, reliable }));
    this.bossPedestals = [600, 850, 1100].map((x, index) => {
      const art = this.add.container(x, GROUND_Y - 42).setDepth(11);
      art.add(this.add.rectangle(0, 0, 150, 68, 0x211735, 0.95).setStrokeStyle(4, 0xc084fc));
      art.add(this.add.text(0, 0, `אפשרות ${index + 1}  [E]`, { fontSize: '20px', fontFamily: 'Arial', fontStyle: 'bold', color: '#fde68a', stroke: '#12091f', strokeThickness: 5 }).setOrigin(0.5));
      return { x, source: sources[index], art };
    });
    this._emitBossClaim('');
    this._emitBossHealth();
  }

  beginBossRound() {
    if (!this.isBoss || !this.bossReading) return;
    this.bossReading = false;
    this.locked = false;
    this.bossPhaseGraceUntil = this.time.now + 1200;
    this._emitBossClaim('בחרו את המקור האמין בעזרת E. עכשיו התחילו להתחמק.');
  }

  _emitBossClaim(feedback) {
    gameEvents.emit('bossClaim', {
      phase: this.bossPhase + 1,
      claim: this.bossClaims[this.bossPhase].claim,
      verdict: this.bossClaims[this.bossPhase].verdict,
      sources: this.bossPedestals.map(pedestal => pedestal.source),
      shielded: this.bossShielded,
      awaitingReady: this.bossReading,
      hits: this.bossHitsThisPhase,
      feedback,
    });
  }

  _selectBossSource(pedestal) {
    if (!this.bossShielded) return;
    if (!pedestal.source.reliable) {
      pedestal.art.list[0].setStrokeStyle(5, 0xfb7185);
      this._emitBossClaim('זה מקור חלש — חפשו מקור רשמי עם מחבר, תאריך או ראיות, ונסו שוב. לא איבדתם לב.');
      return;
    }
    this.bossShielded = false;
    this.bossShield.setAlpha(0.15);
    this.bossProjectiles.clear(true, true);
    this._playCue('shield');
    this._emitBossClaim(`אימות הושלם: ${this.bossClaims[this.bossPhase].verdict} המגן נשבר — התקרבו ולחצו J או S שלוש פעמים.`);
  }

  _telegraphBossProjectile() {
    if (this.locked || !this.bossShielded || this.time.now < this.bossPhaseGraceUntil) return;
    const low = Math.random() < 0.65;
    const y = low ? GROUND_Y - 20 : GROUND_Y - 90;
    const color = low ? 0xf59e0b : 0x38bdf8;
    const warning = this.add.rectangle((this.boss.x + this.player.x) / 2, y, Math.abs(this.boss.x - this.player.x), 8, color, 0.85).setDepth(25);
    this._floatText(this.player.x, y - 30, low ? 'קפיצה!' : 'התכופפו!', low ? '#fde68a' : '#7dd3fc');
    this.tweens.add({ targets: warning, alpha: 0.15, duration: 300, yoyo: true, repeat: 1 });
    this.time.delayedCall(750, () => {
      warning.destroy();
      if (this.locked || !this.bossShielded) return;
      const projectile = this.add.container(this.boss.x - 120, y).setSize(44, 34).setDepth(20);
      projectile.add([
        this.add.circle(0, 0, 22, 0x1e1035, 0.96).setStrokeStyle(5, color),
        this.add.ellipse(0, 0, 25, 15, 0xf5d0fe),
        this.add.circle(0, 0, 7, 0x22d3ee),
        this.add.circle(2, -2, 3, 0xffffff),
      ]);
      this.physics.add.existing(projectile);
      this.bossProjectiles.add(projectile);
      projectile.body.setAllowGravity(false).setVelocityX(this.playerHealth?.assisted ? -155 : -210);
      this.tweens.add({ targets: projectile, angle: 360, duration: 900, repeat: -1 });
    });
  }

  _attackBoss() {
    if (this.locked || this.attacking || this.attackCooldown > 0) return;
    this.attacking = true; this.attackCooldown = 18;
    playCharacterAttack(this, this.player, this.facing, 13); this._playBlip(280);
    if (this.bossShielded) this._floatText(this.boss.x, GROUND_Y - 260, 'המגן פעיל — בדקו מקור!', '#fde68a');
    else if (bossAttackConnects(this.player.avatarId, this.player.x, this.boss.x)) {
      this.bossHealth--; this.bossHitsThisPhase++; this._emitBossHealth(); this._playBlip(700);
      this._emitBossClaim(`פגיעה ${this.bossHitsThisPhase}/3 — המשיכו לתקוף ב־J או S.`);
      this.tweens.add({ targets: this.boss, alpha: 0.35, duration: 80, yoyo: true });
      if (this.bossHealth === 0) this._completeBoss();
      else if (this.bossHitsThisPhase === 3) {
        this.bossPhase++;
        this.time.delayedCall(500, () => this._startBossPhase());
      }
    }
    this.time.delayedCall(320, () => { this.attacking = false; });
  }

  _emitBossHealth() {
    this.bossBar?.setDisplaySize(352 * (this.bossHealth / 9), 16);
    gameEvents.emit('bossHealth', { current: this.bossHealth, max: 9, phase: this.bossPhase + 1 });
  }

  _completeBoss() {
    this.locked = true; this.bossProjectileTimer?.remove(false);
    this.bossProjectiles.clear(true, true); this.bossShield.setVisible(false);
    this.tweens.add({ targets: this.boss, alpha: 0, y: this.boss.y - 80, duration: 700 });
    this._playCue('victory');
    gameEvents.emit('bossComplete', { reward: 'truth-lens' });
  }

  _stage6Gate(id, x, label, color) {
    const art = this.add.container(x, GROUND_Y - 70).setDepth(10);
    art.add(this.add.circle(0, 0, 58, 0x10253b, 0.92).setStrokeStyle(6, color));
    art.add(this.add.text(0, -88, label, { fontSize: '18px', fontFamily: 'Arial', fontStyle: 'bold', align: 'center', color: '#ffffff', stroke: '#06121f', strokeThickness: 5 }).setOrigin(0.5));
    return { id, x, art };
  }

  _interactStage6(object) {
    if (object.id === 'seal' && this.stage6Done === this.stage6Crystals.length && !this.stage6Finished) {
      this.stage6Finished = true;
      gameEvents.emit('machineComplete', { stageId: 'stage6' });
      return;
    }
    if (object.task && !this.stage6Carried) {
      this.stage6Carried = object;
      object.number.setVisible(false);
      gameEvents.emit('stage6Progress', { completed: this.stage6Done, message: `המשימה שעל הגביש: ${object.task.text}. עברו דרך השער המתאים.` });
      return;
    }
    if (!this.stage6Carried || !['ai', 'human'].includes(object.id)) return;
    const crystal = this.stage6Carried;
    if (!isStage6PlacementCorrect(crystal.task, object.id)) {
      damagePlayer(this, object.x);
      crystal.sprite.setPosition(crystal.homeX, GROUND_Y - 42);
      crystal.number.setVisible(true);
      this.stage6Carried = null;
      gameEvents.emit('stage6Progress', { completed: this.stage6Done, message: `עוד לא: ${crystal.task.explanation}` });
      return;
    }
    crystal.placed = true; crystal.sprite.destroy(); crystal.number.destroy(); this.stage6Carried = null; this.stage6Done++;
    this._playCue('correct');
    gameEvents.emit('stage6Progress', { completed: this.stage6Done, message: `נכון: ${crystal.task.explanation}` });
    if (this.stage6Done === this.stage6Crystals.length) {
      this.stage6Seal.art.setVisible(true);
      gameEvents.emit('stage6Progress', { completed: this.stage6Done, message: 'כל הגבישים מוינו! גשו לחותם הסיום הירוק שבמרכז הזירה ולחצו E.' });
    }
  }

  _wireStageDamage() {
    (this.enemies || []).forEach(enemy => this.physics.add.overlap(this.player, enemy.sprite, () => damagePlayer(this, enemy.sprite.x, this.regionId === 'stage3' ? this.stage3Safe : null)));
    if (this.stage3Hazards) this.physics.add.overlap(this.player, this.stage3Hazards, (_player, hazard) => damagePlayer(this, hazard.x, this.stage3Safe));
    if (this.stage3Energy) this.physics.add.overlap(this.player, this.stage3Energy, (_player, hazard) => damagePlayer(this, hazard.x, this.stage3Safe));
    if (this.bossProjectiles) this.physics.add.overlap(this.player, this.bossProjectiles, (_player, projectile) => { if (damagePlayer(this, projectile.x)) projectile.destroy(); });
  }

  _collectStage3Fragment(fragment) {
    if (!fragment.active || this.stage3Collected.includes(fragment.fragmentIndex)) return;
    const item = STAGE3_RAG_FRAGMENTS[fragment.fragmentIndex];
    const { x, y } = fragment;
    this.stage3Collected.push(fragment.fragmentIndex);
    fragment.destroy();
    this._playBlip(820);
    this._floatText(x, y, `${item.letter} — ${item.text}`, '#86efac');
    gameEvents.emit('stage3FragmentCollected', { item, collected: this.stage3Collected.length, total: STAGE3_RAG_FRAGMENTS.length });
  }

  _updateMachineCamera() {
    const cam = this.cameras.main;
    const vw = cam.width / cam.zoom;
    let tx = this.player.x - vw * 0.40;
    tx = Phaser.Math.Clamp(tx, 0, Math.max(0, WORLD_W - vw));
    cam.scrollX = Phaser.Math.Linear(cam.scrollX, tx, 0.12);
    // Fixed vertically so the background's foreground ground stays aligned with
    // the invisible collider — the player always appears to stand on the terrain.
    cam.scrollY = 0;
  }

  // ─── Update loop ──────────────────────────────────────────────────────────

  update() {
    if (!this.player || !this.player.body) return;
    const left = input.left || this.cursors.left.isDown || this.keys.A.isDown;
    const right = input.right || this.cursors.right.isDown || this.keys.D.isDown;
    const crouching = (input.down || this.cursors.down.isDown) && this.player.body.blocked.down;
    const jumpHeld = input.jump || this.cursors.space.isDown || this.keys.SPACE.isDown;
    const jumpPressed = jumpHeld && !this._jumpHeld;
    this._jumpHeld = jumpHeld;
    const onGround = this.player.body.blocked.down;

    setPlayerCrouching(this.player, crouching);
    if (this.locked || crouching) {
      this.player.setVelocityX(0);
    } else {
      if (left && !right) { this.player.setVelocityX(-180); facePlayer(this.player, -1); this.facing = -1; }
      else if (right && !left) { this.player.setVelocityX(180); facePlayer(this.player, 1); this.facing = 1; }
      else { this.player.setVelocityX(0); }
      if (jumpPressed && onGround && !crouching) { this.player.setVelocityY(-540); this._playBlip(520); }
    }

    let next = 'idle';
    if (this.time.now < (this.player.attackUntil || 0)) next = 'attack';
    else if (!onGround) next = 'jump';
    else if (crouching) next = 'crouch';
    else if (Math.abs(this.player.body.velocity.x) > 5) next = 'run';
    playPlayerState(this.player, next);
    syncPlayerVisuals(this.player);
    syncPlayerHealth(this);

    if (this.regionId === 'stage3' && onGround) {
      const safe = this.stage3SafePoints.find(([x, y]) => Math.abs(this.player.x - x) < 65 && Math.abs(this.player.y - y) < 35);
      if (safe) this.stage3Safe = { x: safe[0], y: safe[1] };
    }

    if (!this.locked && !crouching && onGround && left !== right) {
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
    if (this.regionId === 'stage1') {
      if (this.attackCooldown > 0) this.attackCooldown--;
      updateMachineEnemies(this.enemies, this.playerHealth?.assisted ? 0.75 : 1);
    } else if (this.regionId === 'stage3') {
      if (this.attackCooldown > 0) this.attackCooldown--;
      updateMachineEnemies(this.enemies, this.playerHealth?.assisted ? 0.75 : 1);
    } else if (this.regionId === 'stage5') {
      if (this.attackCooldown > 0) this.attackCooldown--;
      updateMachineEnemies(this.enemies, this.playerHealth?.assisted ? 0.75 : 1);
    } else if (this.isBoss && this.attackCooldown > 0) {
      this.attackCooldown--;
    }
    if (this.regionId === 'stage5') {
      while (this.stage5Phase === 'path' && this.stage5PathDone < this.stage5Path.length && this.player.x >= this.stage5Path[this.stage5PathDone].x - 20) {
        this._touchStage5Path(this.stage5PathDone);
      }
      const nearest = this.stage5Objects.reduce((best, object) => Math.abs(object.x - this.player.x) < Math.abs((best?.x ?? Infinity) - this.player.x) ? object : best, null);
      this._lastStage5Object = nearest && Math.abs(nearest.x - this.player.x) < 75 ? nearest : null;
      if (this.stage5Phase === 'bridge' && this.stage5BridgeActive && this.player.x >= 1530) this._completeStage5Temple();
    }
    if (this.regionId === 'stage6') {
      if (this.stage6Carried) {
        this.stage6Carried.sprite.setPosition(this.player.x, this.player.y - 125);
        const crossedGate = stage6GateForPosition(this.player.x);
        if (crossedGate) this._interactStage6(this.stage6Gates.find(gate => gate.id === crossedGate));
      }
      const candidates = this.stage6Carried ? this.stage6Gates : this.stage6Crystals.filter(crystal => !crystal.placed);
      if (this.stage6Done === this.stage6Crystals.length) candidates.push(this.stage6Seal);
      const nearest = candidates.reduce((best, object) => Math.abs(object.x - this.player.x) < Math.abs((best?.x ?? Infinity) - this.player.x) ? object : best, null);
      const nextObject = nearest && Math.abs(nearest.x - this.player.x) < 85 ? nearest : null;
      if (nextObject !== this._lastStage6Object && nextObject?.task && !this.stage6Carried) {
        gameEvents.emit('stage6Progress', { completed: this.stage6Done, message: `גביש: ${nextObject.task.text}. לחצו E כדי להרים.` });
      }
      this._lastStage6Object = nextObject;
      if (this.stage6Done === this.stage6Crystals.length && Math.abs(this.player.x - this.stage6Seal.x) < 70) this._interactStage6(this.stage6Seal);
    }
    if (this.isBoss) {
      const nearest = this.bossPedestals.reduce((best, pedestal) => Math.abs(pedestal.x - this.player.x) < Math.abs((best?.x ?? Infinity) - this.player.x) ? pedestal : best, null);
      this._lastBossPedestal = nearest && Math.abs(nearest.x - this.player.x) < 90 ? nearest : null;
      this.bossProjectiles.children.each(projectile => { if (projectile.x < -40) projectile.destroy(); });
    }
    // Console stages: track proximity so the HUD/E prompt reflects it.
    if (this.isStage && !this.isBoss && !['stage1', 'stage5', 'stage6'].includes(this.regionId)) {
      const nearConsole = this.console && Math.abs(this.console.x - this.player.x) < 70;
      if (shouldOpenStage4Lab(this.regionId, this.stage4LabOpened, this.player, this.console?.x)) {
        this.stage4LabOpened = true;
        this._playBlip(440);
        gameEvents.emit('stageConsole', { stageId: this.regionId });
      }
      if (nearConsole !== this._lastConsole) {
        this._lastConsole = nearConsole;
        gameEvents.emit('nearby', { npc: null, portal: null, questObject: nearConsole ? 'console' : null, region: this.regionId });
      }
    }
    if (this.isStage) this._updateMachineCamera();
  }

  // ─── Interaction helpers ──────────────────────────────────────────────────

  _tryInteract() {
    if (this._lastNPC) { this._playBlip(330); gameEvents.emit('interact', { npcKey: this._lastNPC.npcKey, id: this._lastNPC.id }); return; }
    if (this.regionId === 'stage5' && this._lastStage5Object) { this._interactStage5(this._lastStage5Object); return; }
    if (this.regionId === 'stage6' && this._lastStage6Object) { this._interactStage6(this._lastStage6Object); return; }
    if (this.isBoss && this._lastBossPedestal) { this._selectBossSource(this._lastBossPedestal); return; }
    // Console stages: E near the console opens the stage puzzle (React overlay).
    if (['stage2', 'stage3', 'stage4'].includes(this.regionId) && this._lastConsole) {
      if (this.regionId === 'stage3' && this.stage3Collected.length < STAGE3_RAG_FRAGMENTS.length) {
        this._floatText(this.console.x, this.console.y - 110, `חסרים ${STAGE3_RAG_FRAGMENTS.length - this.stage3Collected.length} חלקים`, '#fde68a');
        return;
      }
      this._playBlip(440); gameEvents.emit('stageConsole', { stageId: this.regionId });
    }
  }

  _tryReturn() {
    if (this._lastReturn) {
      this._playBlip(440);
      this.scene.start('Town', { avatar: this.avatar, progress: this.progress, fromRegion: this.regionId });
    }
  }

  // Visible animated sword swing (non-combat stages). Sweeping crescent blade.
  _swing() {
    if (this._swinging) return;
    this._swinging = true;
    this._playBlip(280);
    playCharacterAttack(this, this.player, this.facing, 13);
    this.time.delayedCall(320, () => { if (this.player) this.player.setAngle(0); this._swinging = false; });
  }

  // ── Machine World combat (J / S = slash) ───────────────────────────────────
  _attack() {
    if (this.isBoss) { this._attackBoss(); return; }
    if (!['stage1', 'stage3', 'stage5'].includes(this.regionId)) { this._swing(); return; }
    if (this.locked || this.attacking || this.attackCooldown > 0) return;
    this.attacking = true;
    this.attackCooldown = 18; // ~300 ms cooldown
    this._playBlip(280);
    const dir = this.facing;
    playCharacterAttack(this, this.player, dir, 13);
    const reach = attackReachFor(this.player.avatarId);
    (this.enemies || []).forEach(e => {
      if (!e.alive || !e.sprite.active) return;
      const forwardDistance = (e.sprite.x - this.player.x) * dir;
      if (forwardDistance >= -16 && forwardDistance <= reach && Math.abs(e.sprite.y - this.player.y) < 80) this._hitEnemy(e);
    });
    this.time.delayedCall(320, () => { this.attacking = false; });
  }

  _hitEnemy(e) {
    e.hp -= 1;
    this._playBlip(500);
    if (e.hp > 0) {
      this.tweens.add({ targets: e.sprite, scaleX: e.baseScale * 1.2, scaleY: e.baseScale * 1.2, duration: 80, yoyo: true });
      e.sprite.setTintFill(0xffffff);
      this.time.delayedCall(80, () => { if (e.sprite.active) e.sprite.clearTint(); });
      this._floatText(e.sprite.x, e.sprite.y - 50, '!', '#fca5a5');
    } else {
      e.alive = false;
      this._playBlip(700);
      this.tweens.add({ targets: e.sprite, alpha: 0, scaleX: 0.2, scaleY: 0.2, duration: 300, onComplete: () => e.sprite.destroy() });
      this._floatText(e.sprite.x, e.sprite.y - 50, '-1', '#fde047');
      if (this.regionId === 'stage1') {
        this._dropFact(e.sprite.x, e.sprite.y - 30, this.kills);
        this.kills++;
        gameEvents.emit('machineKill', { kills: this.kills, total: STAGE1_FACT_ITEMS.length });
      } else if (this.regionId === 'stage5') {
        this.stage5Phase = 'bridge';
        gameEvents.emit('stage5Progress', { step: 3, instruction: 'לכו ימינה ועמדו על לוח הלחץ הזהוב כדי לפתוח את הגשר.', message: 'ה־AI יכול להציע יציאה; אתם מפעילים אותה ובודקים שהיא בטוחה.' });
      }
    }
  }

  _dropFact(x, y, factIndex) {
    const drop = this.factDrops.create(x, y, 'item_gem', 0)
      .setScale(2.4).setDepth(12).setBounce(0.35).setVelocity(Phaser.Math.Between(-45, 45), -180);
    drop.factIndex = factIndex;
    drop.play('gem_spin');
    this._floatText(x, y - 20, 'גביש ידע!', '#67e8f9');
  }

  _collectFact(drop) {
    if (!drop.active || drop.collected) return;
    drop.collected = true;
    const item = STAGE1_FACT_ITEMS[drop.factIndex];
    drop.destroy();
    this.factsCollected++;
    this._playBlip(820);
    gameEvents.emit('machineFactCollected', { item, collected: this.factsCollected, total: STAGE1_FACT_ITEMS.length });
    if (this.factsCollected >= STAGE1_FACT_ITEMS.length && this.questState === 'active') {
      this.questState = 'quiz';
      this.locked = true;
      this.time.delayedCall(700, () => gameEvents.emit('stage1QuizReady'));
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

  _playCue(name) {
    if (this.muted) return;
    const patterns = {
      damage: [[150, 0], [105, 0.08]], switch: [[440, 0], [660, 0.09]],
      correct: [[620, 0], [820, 0.08]], shield: [[520, 0], [920, 0.1]],
      victory: [[523, 0], [659, 0.16], [784, 0.32], [1047, 0.48], [784, 0.72], [880, 0.88], [1047, 1.04], [1319, 1.28]],
    };
    try {
      const ac = this._ac || (this._ac = new (window.AudioContext || window.webkitAudioContext)());
      (patterns[name] || []).forEach(([freq, delay]) => {
        const o = ac.createOscillator(), g = ac.createGain(), start = ac.currentTime + delay, duration = name === 'victory' ? 0.24 : 0.1;
        o.frequency.value = freq; o.type = name === 'victory' ? 'triangle' : 'square'; o.connect(g); g.connect(ac.destination);
        g.gain.setValueAtTime(0.055, start); g.gain.exponentialRampToValueAtTime(0.001, start + duration);
        o.start(start); o.stop(start + duration);
      });
    } catch (e) {}
  }
}
