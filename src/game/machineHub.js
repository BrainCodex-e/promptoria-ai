// Machine World hub — background machinery and the mission portal.
// Everything here is VISUAL ONLY (no physics, no gameplay objects). The only
// gameplay objects in the hub are the player, the invisible ground collider, and
// the mission portal proximity trigger. This keeps the hub responsive and
// avoids the procedural-noise problems we hit before: a few large, readable
// machine silhouettes layered for parallax, not hundreds of tiny props.
import Phaser from 'phaser';

const C = {
  steel: 0x2a3a4a, steelDark: 0x16202c, steelLight: 0x4a5e72,
  rust: 0x7a4a2a, rustDark: 0x4a2a18,
  cyan: 0x00f2ff, cyanDim: 0x0a8aa8,
  moss: 0x3a6a3a, mossLight: 0x5a8a4a,
};

// ── Individual machine silhouettes (all drawn onto one graphics object) ──────

function drawGear(g, cx, cy, r, teeth, color, spokeColor) {
  g.fillStyle(color, 1);
  g.beginPath();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step, a1 = a0 + step * 0.4, a2 = a0 + step * 0.6, a3 = a0 + step;
    g.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
    g.lineTo(cx + Math.cos(a1) * (r + 10), cy + Math.sin(a1) * (r + 10));
    g.lineTo(cx + Math.cos(a2) * (r + 10), cy + Math.sin(a2) * (r + 10));
    g.lineTo(cx + Math.cos(a3) * r, cy + Math.sin(a3) * r);
  }
  g.closePath();
  g.fillPath();
  g.fillStyle(C.steelDark, 1);
  g.fillCircle(cx, cy, r * 0.55);
  g.fillStyle(spokeColor, 1);
  g.fillCircle(cx, cy, r * 0.18);
  // spokes
  g.lineStyle(r * 0.12, color, 1);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r * 0.2, cy + Math.sin(a) * r * 0.2);
    g.lineTo(cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5);
    g.strokePath();
  }
}

function drawTower(g, x, baseY, w, h, broken) {
  g.fillStyle(C.steelDark, 1);
  g.fillRect(x - w / 2, baseY - h, w, h);
  g.fillStyle(C.steel, 1);
  g.fillRect(x - w / 2 + 6, baseY - h + 10, w - 12, h - 20);
  // riveted bands
  g.fillStyle(C.steelLight, 1);
  for (let i = 1; i < 5; i++) g.fillRect(x - w / 2, baseY - h * i / 5, w, 4);
  // broken top — jagged
  if (broken) {
    g.fillStyle(C.steelDark, 1);
    g.beginPath();
    g.moveTo(x - w / 2, baseY - h);
    g.lineTo(x - w / 4, baseY - h - 24);
    g.lineTo(x, baseY - h - 8);
    g.lineTo(x + w / 4, baseY - h - 30);
    g.lineTo(x + w / 2, baseY - h);
    g.closePath();
    g.fillPath();
  }
  // a dark window slit with cyan glow
  g.fillStyle(C.cyan, 0.5);
  g.fillRect(x - 3, baseY - h * 0.7, 6, 18);
}

function drawPipe(g, x0, y0, x1, y1, thick) {
  g.lineStyle(thick, C.steel, 1);
  g.lineStyle(thick + 4, C.steelDark, 1);
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokePath();
  g.lineStyle(thick, C.steel, 1);
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokePath();
  // joints
  g.fillStyle(C.steelLight, 1);
  g.fillCircle(x0, y0, thick / 2 + 4);
  g.fillCircle(x1, y1, thick / 2 + 4);
}

function drawCore(g, cx, cy, r) {
  g.fillStyle(C.steelDark, 1); g.fillCircle(cx, cy, r + 6);
  g.fillStyle(C.cyanDim, 0.8); g.fillCircle(cx, cy, r);
  g.fillStyle(C.cyan, 0.9); g.fillCircle(cx, cy, r * 0.6);
  g.fillStyle(0xffffff, 0.85); g.fillCircle(cx, cy, r * 0.25);
}

function drawPanel(g, x, baseY, w, h) {
  g.fillStyle(C.steelDark, 1); g.fillRoundedRect(x, baseY - h, w, h, 4);
  g.fillStyle(C.steel, 1); g.fillRoundedRect(x + 3, baseY - h + 3, w - 6, h - 6, 3);
  // indicator lights
  const cols = [0x22c55e, 0xfacc15, 0x00f2ff];
  for (let i = 0; i < 3; i++) {
    g.fillStyle(cols[i], 1);
    g.fillCircle(x + 12 + i * 14, baseY - h + 14, 4);
  }
  // a small screen
  g.fillStyle(0x0a2a4a, 1); g.fillRect(x + 6, baseY - h + 26, w - 12, h - 34);
}

function drawVines(g, x, baseY, h) {
  g.lineStyle(4, C.moss, 1);
  g.beginPath();
  g.moveTo(x, baseY);
  for (let i = 0; i < h; i += 14) g.lineTo(x + Math.sin(i * 0.2) * 10, baseY - i);
  g.strokePath();
  // leaves
  g.fillStyle(C.mossLight, 1);
  for (let i = 10; i < h; i += 22) {
    const lx = x + Math.sin(i * 0.2) * 10;
    g.fillCircle(lx + 6, baseY - i, 5);
    g.fillCircle(lx - 6, baseY - i + 6, 4);
  }
}

// ── Layered parallax builder ────────────────────────────────────────────────
// scrollFactor creates depth: distant machinery barely moves, near machinery
// scrolls with the player. All layers are pointer-event-free Phaser graphics.
export function buildMachineHub(scene) {
  const W = 1800, GROUND = 600;

  // Distant layer — huge embedded gears + broken towers (slow parallax)
  const far = scene.add.graphics().setDepth(-25).setScrollFactor(0.3);
  drawGear(far, 280, 320, 120, 14, C.steelDark, C.steel);
  drawGear(far, 520, 420, 80, 12, C.steelDark, C.steel);
  drawGear(far, 1320, 300, 140, 16, C.steelDark, C.steel);
  drawGear(far, 1580, 420, 90, 12, C.steelDark, C.steel);
  drawTower(far, 820, GROUND, 120, 360, true);
  drawTower(far, 1080, GROUND, 100, 300, true);

  // Mid layer — pipes, turbines, arches (medium parallax)
  const mid = scene.add.graphics().setDepth(-15).setScrollFactor(0.6);
  drawPipe(mid, 0, 470, 1800, 470, 14);
  drawPipe(mid, 0, 520, 1800, 520, 10);
  drawPipe(mid, 360, 470, 360, 300, 8);
  drawPipe(mid, 1240, 470, 1240, 300, 8);
  // mechanical arch over the play area
  mid.fillStyle(C.steelDark, 1);
  mid.fillRect(180, 250, 16, 220);
  mid.fillRect(1440, 250, 16, 220);
  mid.fillStyle(C.steel, 1);
  mid.fillRect(180, 250, 1280, 18);
  // turbine (inactive)
  drawGear(mid, 700, 360, 60, 10, C.steel, C.steelLight);

  // Near layer — control panels, cores, cables, vents (full scroll)
  const near = scene.add.graphics().setDepth(-5).setScrollFactor(1);
  drawPanel(near, 120, GROUND, 70, 90);
  drawPanel(near, 1620, GROUND, 70, 90);
  drawCore(near, 460, 520, 16);
  drawCore(near, 1340, 520, 16);
  // cables hanging from the arch
  near.lineStyle(5, C.steel, 1);
  [300, 500, 900, 1200, 1500].forEach(cx => {
    near.beginPath(); near.moveTo(cx, 268); near.lineTo(cx, 340); near.strokePath();
  });
  // rusted vents on the ground line
  near.fillStyle(C.rustDark, 1);
  [200, 1600].forEach(vx => {
    near.fillRoundedRect(vx, GROUND - 30, 90, 24, 4);
    for (let i = 0; i < 5; i++) near.fillRect(vx + 6 + i * 16, GROUND - 28, 10, 18);
  });

  // Foreground — overgrown vines + moss (full scroll, in front of machinery)
  const fg = scene.add.graphics().setDepth(4).setScrollFactor(1);
  [80, 420, 760, 1140, 1520, 1740].forEach((vx, i) => drawVines(fg, vx, GROUND, 60 + (i % 3) * 30));
  // moss patches on the ground
  fg.fillStyle(C.moss, 0.5);
  [150, 600, 980, 1400].forEach(mx => fg.fillEllipse(mx, GROUND - 2, 120, 16));

  // Animated cyan lights + slow gear rotation (skipped if reduced motion)
  if (!scene.reducedMotion) {
    // Pulsing cores
    [460, 1340].forEach(cx => {
      const light = scene.add.graphics().setDepth(-4).setScrollFactor(1);
      light.fillStyle(C.cyan, 0.4); light.fillCircle(cx, 520, 28);
      scene.tweens.add({ targets: light, alpha: { from: 0.4, to: 0.05 }, duration: 1600, yoyo: true, repeat: -1 });
    });
    // Rising steam puffs near the vents
    [245, 1645].forEach(sx => {
      const steam = scene.add.graphics().setDepth(3).setScrollFactor(1);
      steam.fillStyle(0xeaf6ff, 0.18); steam.fillCircle(sx, GROUND - 40, 18);
      scene.tweens.add({ targets: steam, y: -40, alpha: { from: 0.25, to: 0 }, duration: 2200, repeat: -1, delay: Math.random() * 1000 });
    });
  }
}

// ── Mission portal — a circular machine gateway with gears + core ──────────
// Compact (fits the background), interactive only via the proximity trigger
// handled in TownScene. Supports three states:
//   locked    — dark, no glow, no gears rotation
//   available — colored glow + animated gears + ground light
//   completed — green check ring + soft glow
// `accent` is a hex int (e.g. 0x00f2ff). Returns { x, y, stage, state, prompt,
// setState } so TownScene can refresh visuals when progress changes.
export function buildMachinePortal(scene, x, y, stage, state, accent) {
  const cy = y - 70;
  const accentCol = accent || C.cyan;
  const frame = scene.add.graphics().setDepth(20);
  const core = scene.add.graphics().setDepth(21);
  const ring = scene.add.graphics().setDepth(21);
  const cables = scene.add.graphics().setDepth(19);
  const glow = scene.add.graphics().setDepth(18);
  const check = scene.add.graphics().setDepth(22);

  cables.lineStyle(4, C.steel, 1);
  [x - 30, x + 30].forEach(cx => {
    cables.beginPath(); cables.moveTo(cx, cy + 30); cables.lineTo(cx, y); cables.strokePath();
  });

  const labelTitle = scene.add.text(x, y - 130, stage ? stage.emoji + ' ' + stage.title : '', { fontSize: '15px', fontFamily: 'Arial', color: '#ff9d00', stroke: '#0b1026', strokeThickness: 4 }).setOrigin(0.5).setDepth(22);
  const labelSub = scene.add.text(x, y - 110, stage ? stage.subtitle : '', { fontSize: '12px', fontFamily: 'Arial', color: '#7fefff', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(22);
  const prompt = scene.add.text(x, y - 160, 'לחצו E לכניסה', { fontSize: '13px', fontFamily: 'Arial', color: '#fde68a', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(23).setAlpha(0);
  const lockNote = scene.add.text(x, y - 160, '🔒 נעול', { fontSize: '13px', fontFamily: 'Arial', color: '#94a3b8', stroke: '#0b1026', strokeThickness: 3 }).setOrigin(0.5).setDepth(23).setAlpha(0);

  let ringTween, glowTween, frameTween;

  function render(st) {
    frame.clear(); core.clear(); ring.clear(); glow.clear(); check.clear();
    lockNote.setAlpha(0);
    prompt.setAlpha(prompt._kept ? 1 : 0);
    if (st === 'locked') {
      // Dark, inactive, no glow.
      frame.fillStyle(C.steelDark, 1); frame.fillCircle(x, cy, 46);
      frame.fillStyle(0x0a1a2a, 1); frame.fillCircle(x, cy, 40);
      core.fillStyle(0x1a2a3a, 1); core.fillCircle(x, cy, 20);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        drawGear(ring, x + Math.cos(a) * 48, cy + Math.sin(a) * 48, 9, 8, C.steelDark, C.steel);
      }
      labelTitle.setColor('#64748b', '#0b1026');
      labelSub.setColor('#475569', '#0b1026');
      lockNote.setAlpha(1);
    } else if (st === 'available') {
      frame.fillStyle(C.steelDark, 1); frame.fillCircle(x, cy, 46);
      frame.fillStyle(0x0a1a2a, 1); frame.fillCircle(x, cy, 40);
      const a16 = '0x' + accentCol.toString(16).padStart(6, '0');
      core.fillStyle(0x0a3a4a, 0.8); core.fillCircle(x, cy, 30);
      core.fillStyle(accentCol, 0.9); core.fillCircle(x, cy, 20);
      core.fillStyle(0xeaf6ff, 0.95); core.fillCircle(x, cy, 9);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        drawGear(ring, x + Math.cos(a) * 48, cy + Math.sin(a) * 48, 9, 8, C.steel, C.steelLight);
      }
      glow.fillStyle(accentCol, 0.25); glow.fillEllipse(x, y - 4, 110, 16);
      labelTitle.setColor('#ff9d00', '#0b1026');
      labelSub.setColor('#7fefff', '#0b1026');
    } else if (st === 'completed') {
      frame.fillStyle(C.steelDark, 1); frame.fillCircle(x, cy, 46);
      frame.fillStyle(0x0a2a1a, 1); frame.fillCircle(x, cy, 40);
      core.fillStyle(0x0a4a2a, 0.8); core.fillCircle(x, cy, 30);
      core.fillStyle(0x22c55e, 0.9); core.fillCircle(x, cy, 20);
      core.fillStyle(0xbbf7d0, 0.95); core.fillCircle(x, cy, 9);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        drawGear(ring, x + Math.cos(a) * 48, cy + Math.sin(a) * 48, 9, 8, C.steel, C.steelLight);
      }
      glow.fillStyle(0x22c55e, 0.2); glow.fillEllipse(x, y - 4, 110, 16);
      // check mark
      check.lineStyle(5, 0x22c55e, 1); check.beginPath();
      check.moveTo(x - 14, cy); check.lineTo(x - 4, cy + 12); check.lineTo(x + 18, cy - 14); check.strokePath();
      labelTitle.setColor('#86efac', '#0b1026');
      labelSub.setColor('#bbf7d0', '#0b1026');
    }
  }

  render(state || 'locked');

  if (!scene.reducedMotion) {
    ringTween = scene.tweens.add({ targets: ring, rotation: Math.PI * 2, duration: 9000, repeat: -1 });
    frameTween = scene.tweens.add({ targets: frame, alpha: { from: 1, to: 0.75 }, duration: 1000, yoyo: true, repeat: -1 });
    glowTween = scene.tweens.add({ targets: glow, alpha: { from: 0.25, to: 0.5 }, duration: 1000, yoyo: true, repeat: -1 });
  }

  function setState(st) {
    render(st);
    // prompt visibility is driven by proximity in TownScene; preserve it.
    const kept = prompt._kept;
    render(st);
    if (kept) { prompt.setAlpha(1); prompt._kept = true; }
  }

  return { x, y, stage, state, prompt, lockNote, setState };
}