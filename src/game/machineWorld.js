// Machine World — futuristic visual builder for the "machines" region.
// All artwork is programmatic (Phaser graphics + tweens) so there are no
// image-sheet/checkerboard/transparency risks. Only the visuals are built
// here; quest logic, controls, combat and progression are untouched.
import Phaser from 'phaser';

const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 580;

const C = {
  skyTop: 0x0b1026, skyMid: 0x162247, skyBottom: 0x1e2b4a,
  steel: 0x2c3e5e, steelDark: 0x152036, steelLight: 0x3d506d,
  cyan: 0x00f2ff, cyanDim: 0x0a8aa8, orange: 0xff9d00, yellow: 0xffcc00,
  iron: 0x202028, ironLight: 0x3a3a44,
};

function rng(seed) {
  return () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
}

// ── Layered parallax background ──────────────────────────────────────────
export function buildMachineBackground(scene) {
  const sky = scene.add.graphics().setScrollFactor(0.08).setDepth(-30);
  sky.fillStyle(C.skyTop, 1);  sky.fillRect(-500, -120, 2800, 380);
  sky.fillStyle(C.skyMid, 1);  sky.fillRect(-500, 260, 2800, 220);
  sky.fillStyle(C.skyBottom, 1); sky.fillRect(-500, 480, 2800, 360);

  const mg = scene.add.graphics().setScrollFactor(0.06).setDepth(-29);
  mg.fillStyle(0xeaf6ff, 0.07); mg.fillCircle(1480, 150, 120);
  const moon = scene.add.graphics().setScrollFactor(0.06).setDepth(-28);
  moon.fillStyle(0xeaf6ff, 1); moon.fillCircle(1480, 150, 56);
  moon.fillStyle(0xcfe0f5, 0.6); moon.fillCircle(1498, 138, 36);

  const stars = scene.add.graphics().setScrollFactor(0.12).setDepth(-27);
  const r1 = rng(7);
  for (let i = 0; i < 90; i++) {
    stars.fillStyle(0xcfe8ff, 0.4 + r1() * 0.5);
    stars.fillRect(-500 + r1() * 2800, 10 + r1() * 380, 2, 2);
  }

  // Far city silhouette
  const far = scene.add.graphics().setScrollFactor(0.2).setDepth(-26);
  const r2 = rng(11); let fx = -500;
  while (fx < 2300) {
    const w = 36 + r2() * 60, h = 110 + r2() * 170;
    far.fillStyle(0x18223e, 1); far.fillRect(fx, GROUND_Y - h, w, h);
    for (let wy = GROUND_Y - h + 14; wy < GROUND_Y - 12; wy += 13)
      for (let wx = fx + 5; wx < fx + w - 5; wx += 9)
        if (r2() < 0.35) { far.fillStyle(C.cyan, 0.45); far.fillRect(wx, wy, 3, 4); }
    fx += w + 5;
  }

  // Mid city
  const mid = scene.add.graphics().setScrollFactor(0.4).setDepth(-25);
  const r3 = rng(23); let mx = -400;
  while (mx < 2200) {
    const w = 56 + r3() * 70, h = 170 + r3() * 210;
    mid.fillStyle(0x223252, 1); mid.fillRect(mx, GROUND_Y - h, w, h);
    mid.fillStyle(0x2c4068, 1); mid.fillRect(mx, GROUND_Y - h, w, 5);
    for (let wy = GROUND_Y - h + 12; wy < GROUND_Y - 12; wy += 15)
      for (let wx = mx + 7; wx < mx + w - 7; wx += 13) {
        const r = r3();
        if (r < 0.28) { mid.fillStyle(C.cyan, 0.7); mid.fillRect(wx, wy, 4, 5); }
        else if (r < 0.36) { mid.fillStyle(C.orange, 0.7); mid.fillRect(wx, wy, 4, 5); }
      }
    if (r3() < 0.5) { mid.fillStyle(C.cyan, 0.85); mid.fillRect(mx + w / 2 - 16, GROUND_Y - h + 22, 32, 5); }
    mx += w + 8;
  }

  // Near machinery (behind gameplay)
  const near = scene.add.graphics().setScrollFactor(0.65).setDepth(-12);
  for (let i = 0; i < 6; i++) {
    const x = 80 + i * 310 + (i % 2) * 50;
    near.fillStyle(0x202838, 1); near.fillRect(x, GROUND_Y - 160, 74, 160);
    near.fillStyle(C.iron, 1); near.fillRect(x, GROUND_Y - 160, 74, 6);
    for (let r = 0; r < 8; r++) {
      near.fillStyle(0x0a1626, 1); near.fillRect(x + 6, GROUND_Y - 154 + r * 18, 62, 13);
      near.fillStyle(C.cyan, 0.85); near.fillRect(x + 9, GROUND_Y - 152 + r * 18, 4, 9);
      near.fillStyle(C.orange, 0.6); near.fillRect(x + 60, GROUND_Y - 152 + r * 18, 4, 9);
    }
  }
  near.lineStyle(9, 0x3d506d, 1); near.beginPath(); near.moveTo(0, GROUND_Y - 210); near.lineTo(WORLD_W, GROUND_Y - 210); near.strokePath();
  near.lineStyle(6, 0x2c3e5e, 1); near.beginPath(); near.moveTo(0, GROUND_Y - 250); near.lineTo(WORLD_W, GROUND_Y - 250); near.strokePath();
  for (let i = 0; i < 7; i++) { near.fillStyle(0x3d506d, 1); near.fillCircle(200 + i * 240, GROUND_Y - 210, 9); }
}

// ── Metal ground ───────────────────────────────────────────────────────────
export function buildMachineGround(scene, platforms) {
  const g = scene.add.graphics().setDepth(1);
  g.fillStyle(C.steelDark, 1); g.fillRect(0, GROUND_Y, WORLD_W, WORLD_H - GROUND_Y);
  g.fillStyle(C.steel, 1); g.fillRect(0, GROUND_Y, WORLD_W, 14);
  g.fillStyle(C.steelLight, 1); g.fillRect(0, GROUND_Y, WORLD_W, 4);
  g.fillStyle(C.cyan, 1); g.fillRect(0, GROUND_Y + 14, WORLD_W, 3);
  for (let x = 0; x < WORLD_W; x += 220)
    for (let i = 0; i < 6; i++) { g.fillStyle((i % 2 === 0) ? C.yellow : C.iron, 1); g.fillRect(x + i * 18, GROUND_Y + 40, 18, 12); }
  for (let x = 16; x < WORLD_W; x += 40) { g.fillStyle(C.ironLight, 1); g.fillCircle(x, GROUND_Y + 70, 3); }
  g.fillStyle(0x3d506d, 1); g.fillRect(0, GROUND_Y + 90, WORLD_W, 10);
  g.fillStyle(C.cyanDim, 1); g.fillRect(0, GROUND_Y + 90, WORLD_W, 2);
  const body = scene.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel').setDisplaySize(WORLD_W, 128).refreshBody();
  platforms.add(body);
}

// ── One-way tech platforms ──────────────────────────────────────────────────
export function buildMachinePlatforms(scene) {
  const oneway = scene.physics.add.staticGroup();
  const spots = [[320, 420, 170], [880, 360, 190], [1380, 440, 170]];
  spots.forEach(([x, y, w]) => {
    const p = scene.add.graphics().setDepth(4);
    p.fillStyle(C.steelDark, 1); p.fillRoundedRect(x, y, w, 22, 4);
    p.fillStyle(C.steel, 1); p.fillRoundedRect(x, y, w, 8, 4);
    p.fillStyle(C.cyan, 1); p.fillRect(x + 4, y, w - 8, 3);
    p.fillStyle(C.yellow, 1); p.fillRect(x, y + 14, 10, 6); p.fillRect(x + w - 10, y + 14, 10, 6);
    p.fillStyle(C.cyan, 0.5); p.fillRect(x + w / 2 - 20, y + 22, 40, 6);
    p.fillStyle(C.cyan, 0.2); p.fillRect(x + w / 2 - 30, y + 28, 60, 8);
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
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    g.fillStyle(i % 2 ? C.orange : C.yellow, 1); g.fillCircle(cx + Math.cos(a) * 84, cy + Math.sin(a) * 84, 3);
  }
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
    const d = scene.add.graphics().setDepth(7).setScrollFactor(1);
    d.fillStyle(C.cyan, 0.7); d.fillCircle(0, 0, 2);
    d.x = x; d.y = y;
    if (!scene.reducedMotion) {
      scene.tweens.add({ targets: d, y: y - 140, alpha: { from: 0.7, to: 0 }, duration: 3500 + Math.random() * 2500,
        repeat: -1, delay: Math.random() * 3500 });
    }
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