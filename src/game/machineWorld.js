// Machine World — "ancient machine civilization reclaimed by nature" visual +
// combat builder for the "machines" region. All artwork is programmatic
// (Phaser graphics + tweens); enemies reuse the existing snail sprite (tinted).
import Phaser from 'phaser';

const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 580;

const C = {
  skyTop: 0x1a3a4a, skyMid: 0x2a5a6a, skyBottom: 0x3a7a6a,
  grass: 0x4a7a2a, grassLight: 0x5fa03a, dirt: 0x4a3a2a, rock: 0x5a4a3a,
  steel: 0x4a5a5a, steelDark: 0x2a3a3a, cyan: 0x00f2ff, orange: 0xff9d00,
  iron: 0x202028, tree: 0x2a6a3a, bark: 0x3a2a1a,
};

function rng(seed) { return () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }; }

// ── 3-layer parallax: mountains/sky → machine ruins + forest → foreground ─────
export function buildMachineBackground(scene) {
  const sky = scene.add.graphics().setScrollFactor(0.15).setDepth(-30);
  sky.fillStyle(C.skyTop, 1); sky.fillRect(-500, -120, 2800, 300);
  sky.fillStyle(C.skyMid, 1); sky.fillRect(-500, 180, 2800, 200);
  sky.fillStyle(C.skyBottom, 1); sky.fillRect(-500, 380, 2800, 200);
  sky.fillStyle(0xeaf6ff, 0.4); sky.fillCircle(1400, 160, 50);
  // distant mountains
  sky.fillStyle(0x2a4a4a, 1);
  for (let i = 0; i < 6; i++) { const x = i * 400 - 100; sky.fillTriangle(x, GROUND_Y, x + 200, GROUND_Y - 260, x + 400, GROUND_Y); }
  sky.fillStyle(0x345a5a, 1);
  for (let i = 0; i < 6; i++) { const x = i * 380 - 60; sky.fillTriangle(x, GROUND_Y, x + 180, GROUND_Y - 200, x + 360, GROUND_Y); }

  // Mid: machine ruins + forest
  const mid = scene.add.graphics().setScrollFactor(0.4).setDepth(-25);
  const gear = (cx, cy, r, col) => {
    mid.fillStyle(col, 1); mid.fillCircle(cx, cy, r);
    mid.fillStyle(0x1a2a2a, 1); mid.fillCircle(cx, cy, r * 0.4);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; mid.fillStyle(col, 1); mid.fillRect(cx + Math.cos(a) * r - 6, cy + Math.sin(a) * r - 6, 12, 12); }
  };
  gear(300, GROUND_Y - 120, 80, 0x4a6a6a);
  gear(1200, GROUND_Y - 100, 100, 0x3a5a5a);
  gear(1600, GROUND_Y - 140, 70, 0x4a6a6a);
  mid.fillStyle(C.cyan, 0.8); mid.fillCircle(300, GROUND_Y - 120, 18); mid.fillCircle(1200, GROUND_Y - 100, 22); mid.fillCircle(1600, GROUND_Y - 140, 16);
  const tree = (x, h) => {
    mid.fillStyle(C.bark, 1); mid.fillRect(x - 4, GROUND_Y - h, 8, h);
    mid.fillStyle(C.tree, 1); mid.fillCircle(x, GROUND_Y - h, 30); mid.fillCircle(x - 18, GROUND_Y - h + 10, 22); mid.fillCircle(x + 18, GROUND_Y - h + 10, 22);
  };
  [150, 500, 900, 1100, 1450, 1750].forEach((x, i) => tree(x, 80 + (i % 3) * 20));
  mid.lineStyle(8, 0x4a5a5a, 1); mid.beginPath(); mid.moveTo(0, GROUND_Y - 60); mid.lineTo(WORLD_W, GROUND_Y - 60); mid.strokePath();

  // Near: foreground vegetation + structures
  const near = scene.add.graphics().setScrollFactor(0.65).setDepth(-12);
  for (let i = 0; i < 10; i++) {
    const x = 100 + i * 180 + (i % 2) * 40;
    near.fillStyle(C.tree, 1); near.fillCircle(x, GROUND_Y - 10, 18); near.fillCircle(x - 12, GROUND_Y - 6, 14); near.fillCircle(x + 12, GROUND_Y - 6, 14);
    near.lineStyle(3, 0x3a8a4a, 1); near.beginPath(); near.moveTo(x + 30, GROUND_Y); near.lineTo(x + 40, GROUND_Y - 30); near.strokePath();
  }
  for (let i = 0; i < 6; i++) { const x = 200 + i * 300; near.lineStyle(3, 0x3a8a4a, 1); near.beginPath(); near.moveTo(x, GROUND_Y - 200); near.lineTo(x + 5, GROUND_Y - 120); near.strokePath(); }
}

// ── Grassy ground (nature reclaimed) with a machine pipe at the base ────────
export function buildMachineGround(scene, platforms) {
  const g = scene.add.graphics().setDepth(1);
  g.fillStyle(C.dirt, 1); g.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);
  g.fillStyle(C.grass, 1); g.fillRect(0, GROUND_Y, WORLD_W, 16);
  g.fillStyle(C.grassLight, 1); g.fillRect(0, GROUND_Y, WORLD_W, 5);
  for (let x = 0; x < WORLD_W; x += 12) { g.fillStyle(C.grassLight, 1); g.fillRect(x, GROUND_Y - 4, 3, 6); }
  g.fillStyle(C.steel, 1); g.fillRect(0, GROUND_Y + 90, WORLD_W, 10);
  g.fillStyle(C.cyan, 0.6); g.fillRect(0, GROUND_Y + 90, WORLD_W, 2);
  for (let x = 30; x < WORLD_W; x += 160) { g.fillStyle(C.rock, 1); g.fillCircle(x, GROUND_Y + 60, 8); }
  const body = scene.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel').setDisplaySize(WORLD_W, 128).refreshBody();
  platforms.add(body);
}

// ── One-way grass-topped tech platforms ──────────────────────────────────────
export function buildMachinePlatforms(scene) {
  const oneway = scene.physics.add.staticGroup();
  const spots = [[320, 420, 170], [880, 360, 190], [1380, 440, 170]];
  spots.forEach(([x, y, w]) => {
    const p = scene.add.graphics().setDepth(4);
    p.fillStyle(C.dirt, 1); p.fillRoundedRect(x, y, w, 22, 4);
    p.fillStyle(C.grass, 1); p.fillRoundedRect(x, y, w, 8, 4);
    p.fillStyle(C.grassLight, 1); p.fillRect(x + 2, y, w - 4, 3);
    p.fillStyle(C.cyan, 0.5); p.fillRect(x + w / 2 - 20, y + 22, 40, 5);
    const body = scene.physics.add.staticImage(x + w / 2, y + 9, 'pixel').setDisplaySize(w, 18).refreshBody();
    oneway.add(body);
  });
  return oneway;
}

// ── AI Instructor (floating robot) ──────────────────────────────────────────
export function buildMachineNPC(scene, region) {
  const x = 1200, baseY = GROUND_Y;
  const container = scene.add.container(x, baseY - 70).setDepth(10);
  const g = scene.add.graphics();
  g.fillStyle(C.cyan, 0.25); g.fillEllipse(0, 40, 70, 16);
  g.lineStyle(2, C.cyan, 0.8); g.strokeEllipse(0, 40, 70, 16);
  g.fillStyle(0xe8eef5, 1); g.fillRoundedRect(-22, 10, 44, 30, 8);
  g.fillStyle(0xc2d0e2, 1); g.fillRoundedRect(-22, 26, 44, 14, 8);
  g.fillStyle(0xf5f9ff, 1); g.fillCircle(0, -14, 26);
  g.fillStyle(0xd6e4f5, 1); g.fillCircle(0, -2, 22);
  g.fillStyle(C.cyan, 1); g.fillRoundedRect(-12, -20, 24, 10, 4);
  g.fillStyle(0xffffff, 0.9); g.fillCircle(0, -15, 3);
  g.lineStyle(3, 0xc2d0e2, 1); g.beginPath(); g.moveTo(0, -40); g.lineTo(0, -50); g.strokePath();
  g.fillStyle(C.orange, 1); g.fillCircle(0, -52, 4);
  container.add(g);
  if (!scene.reducedMotion) scene.tweens.add({ targets: container, y: baseY - 82, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  const icon = scene.add.sprite(x, baseY - 150, 'fx_exclamation').setScale(2.5).setDepth(14); icon.play('exclaim');
  scene.add.text(x, baseY - 174, region.npc, { fontSize: '16px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 4 }).setOrigin(0.5).setDepth(14);
  return { x, npcKey: region.npcKey, id: region.id, icon };
}

// ── Futuristic portal (correctly sized ~1.5× player) ────────────────────────
export function buildMachinePortal(scene) {
  const x = 120, y = GROUND_Y, cx = x, cy = y - 95;
  const g = scene.add.graphics().setDepth(8);
  g.fillStyle(0x2a3a5e, 1); g.fillCircle(cx, cy, 92);
  g.fillStyle(C.steelDark, 1); g.fillCircle(cx, cy, 84);
  g.fillStyle(0x0a2a4a, 1); g.fillCircle(cx, cy, 70);
  g.fillStyle(C.cyan, 0.8); g.fillCircle(cx, cy, 50);
  g.fillStyle(0xffffff, 0.7); g.fillCircle(cx, cy, 20);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.fillStyle(i % 2 ? C.orange : 0xffcc00, 1); g.fillCircle(cx + Math.cos(a) * 84, cy + Math.sin(a) * 84, 3); }
  const arc = scene.add.graphics().setDepth(9);
  if (!scene.reducedMotion) {
    scene.tweens.add({ targets: { v: 0 }, v: Math.PI * 2, duration: 3000, repeat: -1, ease: 'Linear',
      onUpdate: t => { arc.clear(); arc.lineStyle(3, C.cyan, 0.9); arc.beginPath(); arc.arc(cx, cy, 62, t.targets[0].v, t.targets[0].v + 1.4); arc.strokePath(); } });
    scene.tweens.add({ targets: g, alpha: { from: 1, to: 0.82 }, duration: 900, yoyo: true, repeat: -1 });
  }
  scene.add.text(x, y - 200, '← חזרה לכפר', { fontSize: '14px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 4 }).setOrigin(0.5).setDepth(14);
  return { x, y };
}

// ── Learning terminals (visual stations) ───────────────────────────────────
export function buildMachineTerminals(scene) {
  const spots = [[320, 420], [880, 360], [600, GROUND_Y]];
  spots.forEach(([x, baseY], i) => {
    const t = scene.add.graphics().setDepth(5);
    t.fillStyle(C.iron, 1); t.fillRect(x - 3, baseY - 30, 6, 30);
    t.fillStyle(0x2a3a5e, 1); t.fillRoundedRect(x - 26, baseY - 78, 52, 48, 5);
    t.fillStyle(C.iron, 1); t.fillRect(x - 26, baseY - 34, 52, 4);
    t.fillStyle(0x06121f, 1); t.fillRoundedRect(x - 22, baseY - 74, 44, 30, 3);
    t.fillStyle(C.cyan, 0.9);
    t.fillRect(x - 18, baseY - 70, 16, 3); t.fillRect(x - 18, baseY - 64, 28, 3);
    t.fillRect(x - 18, baseY - 58, 22, 3); t.fillRect(x - 18, baseY - 52, 12, 3);
    t.lineStyle(2, C.cyan, 0.8); t.strokeRoundedRect(x - 22, baseY - 74, 44, 30, 3);
    t.fillStyle(C.orange, 1); t.fillCircle(x + 20, baseY - 40, 3);
    const glow = scene.add.graphics().setDepth(6);
    glow.fillStyle(C.cyan, 0.12); glow.fillRoundedRect(x - 22, baseY - 74, 44, 30, 3);
    if (!scene.reducedMotion) scene.tweens.add({ targets: glow, alpha: { from: 0.12, to: 0.4 }, duration: 600 + i * 180, yoyo: true, repeat: -1 });
  });
}

// ── Environmental life (data particles + spinning fan) ──────────────────────
export function buildMachineEffects(scene) {
  for (let i = 0; i < 14; i++) {
    const x = 100 + Math.random() * (WORLD_W - 200);
    const y = GROUND_Y + 20 + Math.random() * 100;
    const d = scene.add.graphics().setDepth(7);
    d.fillStyle(C.cyan, 0.7); d.fillCircle(0, 0, 2);
    d.x = x; d.y = y;
    if (!scene.reducedMotion) scene.tweens.add({ targets: d, y: y - 140, alpha: { from: 0.7, to: 0 }, duration: 3500 + Math.random() * 2500, repeat: -1, delay: Math.random() * 3500 });
  }
  const fanX = 720, fanY = GROUND_Y - 270;
  const housing = scene.add.graphics().setScrollFactor(0.65).setDepth(-11);
  housing.fillStyle(0x202838, 1); housing.fillCircle(fanX, fanY, 26);
  housing.fillStyle(0x0a1626, 1); housing.fillCircle(fanX, fanY, 22);
  const fan = scene.add.graphics().setScrollFactor(0.65).setDepth(-10);
  fan.fillStyle(0x8a98ac, 1); fan.fillRect(-2, -20, 4, 40); fan.fillRect(-20, -2, 40, 4);
  fan.x = fanX; fan.y = fanY;
  if (!scene.reducedMotion) scene.tweens.add({ targets: fan, angle: 360, duration: 2200, repeat: -1, ease: 'Linear' });
}

// ── Slime enemies (reuse snail sprite, tinted green) with patrol + facing ────
// Snail sprite faces LEFT by default → flipX = dir > 0 makes it face the move dir.
export function buildMachineEnemies(scene) {
  const defs = [{ x: 520, range: 80 }, { x: 820, range: 80 }, { x: 1120, range: 80 }];
  return defs.map(d => {
    const sp = scene.physics.add.sprite(d.x, GROUND_Y, 'creature_snail')
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setDepth(6)
      .setTint(0x3fae5a);
    sp.body.setSize(40, 28).setOffset(4, 4).setAllowGravity(true);
    sp.play('snail_walk');
    return { sprite: sp, x0: d.x, range: d.range, dir: 1, hp: 1, alive: true, baseScale: 2 };
  });
}

export function updateMachineEnemies(slimes) {
  slimes.forEach(s => {
    if (!s.alive || !s.sprite.active) return;
    const sp = s.sprite;
    sp.setVelocityX(s.dir * 40);
    sp.flipX = s.dir > 0; // face the movement direction
    if (sp.x < s.x0 - s.range) s.dir = 1;
    if (sp.x > s.x0 + s.range) s.dir = -1;
  });
}