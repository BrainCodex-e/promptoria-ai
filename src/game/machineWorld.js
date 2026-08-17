// Machine World — playable-map builder for the "machines" region.
// The environment is a single 16:9 background image (uploaded artwork).
// Only gameplay-required objects are layered on top:
//   - invisible ground collider (aligned with the artwork's foreground ground)
//   - compact return portal (exit back to the village)
//   - three quest slimes (System Infestation)
// No decorative NPCs, terminals, particles, or duplicate props are spawned.
import Phaser from 'phaser';

const WORLD_W = 1800, WORLD_H = 720, GROUND_Y = 600;
const C = { cyan: 0x00f2ff, steelDark: 0x2a3a3a };

// Full-screen background image. Fixed to the viewport (scrollFactor 0) so it
// stays visually stable behind gameplay — the artwork IS the environment.
// Sized with "cover" logic so it fills the viewport without stretching.
export function buildMachineBackground(scene) {
  const cam = scene.cameras.main;
  const img = scene.add.image(cam.width / 2, cam.height / 2, 'machine_bg')
    .setScrollFactor(0)
    .setDepth(-30);
  const scale = Math.max(cam.width / img.width, cam.height / img.height);
  img.setDisplaySize(img.width * scale, img.height * scale);
  return img;
}

// Invisible ground collider — the artwork already shows the ground, so we add
// NO visual duplicate. Only the physics body the player/enemies stand on.
export function buildMachineGround(scene, platforms) {
  const body = scene.physics.add.staticImage(WORLD_W / 2, GROUND_Y + 64, 'pixel')
    .setDisplaySize(WORLD_W, 128).refreshBody();
  platforms.add(body);
}

// Compact return portal (gameplay object — exit to the village). Kept small so
// it doesn't clutter the scene; the background provides the atmosphere.
export function buildMachinePortal(scene) {
  const x = 120, y = GROUND_Y, cx = x, cy = y - 60;
  const g = scene.add.graphics().setDepth(8);
  g.fillStyle(0x2a3a5e, 1); g.fillCircle(cx, cy, 26);
  g.fillStyle(C.steelDark, 1); g.fillCircle(cx, cy, 22);
  g.fillStyle(0x0a2a4a, 1); g.fillCircle(cx, cy, 17);
  g.fillStyle(C.cyan, 0.85); g.fillCircle(cx, cy, 11);
  g.fillStyle(0xffffff, 0.7); g.fillCircle(cx, cy, 5);
  if (!scene.reducedMotion) scene.tweens.add({ targets: g, alpha: { from: 1, to: 0.7 }, duration: 900, yoyo: true, repeat: -1 });
  scene.add.text(x, y - 110, '← חזרה לכפר', { fontSize: '14px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 4 }).setOrigin(0.5).setDepth(14);
  return { x, y };
}

// ── Slime enemies (programmatic green blob — no snail sprite) with patrol ────
// A simple canvas texture keeps the mission self-contained and avoids any
// spritesheet/asset issues. The slime patrols a small range and faces its move dir.
function ensureSlimeTexture(scene) {
  if (scene.textures.exists('slime')) return;
  const tex = scene.textures.createCanvas('slime', 48, 32);
  const ctx = tex.getContext();
  ctx.fillStyle = '#3fae5a';
  ctx.beginPath(); ctx.ellipse(24, 22, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a7a3a';
  ctx.beginPath(); ctx.ellipse(24, 28, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(13, 12, 8, 8); ctx.fillRect(27, 12, 8, 8);
  ctx.fillStyle = '#0a1a2a'; ctx.fillRect(15, 14, 4, 4); ctx.fillRect(29, 14, 4, 4);
  // a cyan corruption tint edge
  ctx.strokeStyle = 'rgba(0,242,255,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(24, 22, 20, 13, 0, 0, Math.PI * 2); ctx.stroke();
  tex.refresh();
}

export function buildMachineEnemies(scene) {
  ensureSlimeTexture(scene);
  const defs = [{ x: 560, range: 70 }, { x: 880, range: 70 }, { x: 1180, range: 70 }];
  return defs.map(d => {
    const sp = scene.physics.add.sprite(d.x, GROUND_Y, 'slime')
      .setOrigin(0.5, 1).setScale(2).setCollideWorldBounds(true).setDepth(6);
    sp.body.setSize(40, 28).setOffset(4, 4).setAllowGravity(true);
    // gentle squash to suggest slime locomotion (no spritesheet needed)
    if (!scene.reducedMotion) scene.tweens.add({ targets: sp, scaleY: 1.7, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return { sprite: sp, x0: d.x, range: d.range, dir: 1, hp: 1, alive: true, baseScale: 2 };
  });
}

export function updateMachineEnemies(slimes) {
  slimes.forEach(s => {
    if (!s.alive || !s.sprite.active) return;
    const sp = s.sprite;
    sp.setVelocityX(s.dir * 40);
    sp.flipX = s.dir > 0;
    if (sp.x < s.x0 - s.range) s.dir = 1;
    if (sp.x > s.x0 + s.range) s.dir = -1;
  });
}