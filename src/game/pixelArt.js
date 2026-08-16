// Original pixel-art sprites generated at runtime — no external assets.

function addTexture(scene, key, rows, palette) {
  const h = rows.length, w = rows[0].length;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = rows[y][x];
      if (c === '.' || c === ' ') continue;
      ctx.fillStyle = palette[c] || '#000000';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  tex.refresh();
}

function canvasTex(scene, key, w, h, draw) {
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  draw(ctx, w, h);
  tex.refresh();
}

// ---------- Characters (chibi 12x18) ----------
const TOP = [
  '....HHHH....',
  '...HHHHHH...',
  '..HHSSSSHH..',
  '..HSEESSEH..',
  '..HSSSSSSH..',
  '..HSSSSSSH..',
  '...HSSSSH...',
  '..AAAAAAAA..',
  '.OOOOOOOOOO.',
  '.OOOOOOOOOO.',
  '.OOOAAAAOOO.',
  '.OOOOOOOOOO.',
  '.OOOOOOOOOO.',
  '..OOOOOOOO..',
];
const idleLegs  = ['..OO....OO..', '..BB....BB..', '..BB....BB..', '..BB....BB..'];
const walk1Legs = ['..OO....OO..', '.BB....BB...', 'BB....BB....', '.BB..BB.....'];
const walk2Legs = ['..OO....OO..', '..BB....BB..', '...BB....BB.', '....BB..BB..'];
const jumpLegs  = ['..OO....OO..', '.BB....BB...', '.BB....BB...', '..BB..BB....'];
const idleRows  = [...TOP, ...idleLegs];
const walk1Rows = [...TOP, ...walk1Legs];
const walk2Rows = [...TOP, ...walk2Legs];
const jumpRows  = [...TOP, ...jumpLegs];

function addChibi(scene, key, outfit, accent, hair = '#2d1b4e', boots = '#3b1d5e') {
  addTexture(scene, key, key.startsWith('player_jump') ? jumpRows : idleRows, {
    H: hair, S: '#fbcfa6', E: '#1a1a2e', O: outfit, A: accent, B: boots,
  });
}

const bettyRows = [
  '..KKKKKK..',
  '.KCCCCCCK.',
  'KCWWWWWWCK',
  'KCWBWBWWCK',
  'KCWWWWWWCK',
  'KCWWWWWWCK',
  '.KCCCCCCK.',
  '..KKKKKK..',
  '....K.....',
  '....K.....',
];

// ---------- Environmental tiles (procedural) ----------
function drawGround(ctx, w, h) {
  ctx.fillStyle = '#6b3d1a'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { ctx.fillStyle = Math.random() < 0.5 ? '#5a3015' : '#7a4a22'; ctx.fillRect((Math.random() * w) | 0, 8 + ((Math.random() * (h - 8)) | 0), 2, 2); }
  for (let i = 0; i < 5; i++) { const x = (Math.random() * w) | 0, y = 12 + ((Math.random() * (h - 14)) | 0); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = '#6b6b6b'; ctx.fillRect(x, y + 2, 3, 1); }
  ctx.fillStyle = '#3fae5a'; ctx.fillRect(0, 0, w, 8);
  ctx.fillStyle = '#2e8b4a'; for (let x = 0; x < w; x += 2) ctx.fillRect(x, 6, 1, 2);
  for (let x = 0; x < w; x += 3) { const hh = 2 + ((Math.random() * 3) | 0); ctx.fillStyle = '#6fcf8a'; ctx.fillRect(x, 8 - hh, 1, hh); }
  ctx.fillStyle = '#2e8b4a'; ctx.fillRect(0, 8, w, 1);
}

function drawPlatform(ctx, w, h) {
  ctx.fillStyle = '#6b3d1a'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = Math.random() < 0.5 ? '#5a3015' : '#7a4a22'; ctx.fillRect((Math.random() * w) | 0, 8 + ((Math.random() * (h - 8)) | 0), 2, 2); }
  for (let i = 0; i < 3; i++) { const x = (Math.random() * w) | 0, y = 12 + ((Math.random() * (h - 14)) | 0); ctx.fillStyle = '#9a9a9a'; ctx.fillRect(x, y, 3, 2); ctx.fillStyle = '#6b6b6b'; ctx.fillRect(x, y + 2, 3, 1); }
  ctx.fillStyle = '#3fae5a'; ctx.fillRect(0, 0, w, 7);
  ctx.fillStyle = '#2e8b4a'; for (let x = 0; x < w; x += 2) ctx.fillRect(x, 5, 1, 2);
  for (let x = 0; x < w; x += 3) { const hh = 2 + ((Math.random() * 3) | 0); ctx.fillStyle = '#6fcf8a'; ctx.fillRect(x, 7 - hh, 1, hh); }
  ctx.fillStyle = '#4a2c12'; ctx.fillRect(0, h - 2, w, 2);
}

function drawTree(ctx, w, h) {
  ctx.fillStyle = '#6b3d1a'; ctx.fillRect(w / 2 - 4, h - 14, 8, 14);
  ctx.fillStyle = '#4a2c12'; ctx.fillRect(w / 2 - 4, h - 14, 2, 14);
  ctx.fillStyle = '#8a5a2a'; ctx.fillRect(w / 2 + 2, h - 14, 2, 14);
  const blobs = [[w / 2, h * 0.34, 13], [w / 2 - 7, h * 0.46, 9], [w / 2 + 7, h * 0.46, 9], [w / 2, h * 0.55, 11]];
  ctx.fillStyle = '#2e8b4a'; blobs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#3fae5a'; blobs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x - 2, y - 2, r - 2, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#6fcf8a'; ctx.beginPath(); ctx.arc(w / 2 - 3, h * 0.3, 4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(w / 2 + 5, h * 0.42, 3, 0, 7); ctx.fill();
}

function drawBush(ctx, w, h) {
  ctx.fillStyle = '#2e8b4a';
  ctx.beginPath(); ctx.arc(w * 0.3, h * 0.6, h * 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.7, h * 0.6, h * 0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(w * 0.5, h * 0.45, h * 0.45, 0, 7); ctx.fill();
  ctx.fillStyle = '#3fae5a'; ctx.beginPath(); ctx.arc(w * 0.4, h * 0.5, h * 0.3, 0, 7); ctx.fill();
  ctx.fillStyle = '#6fcf8a'; ctx.fillRect(w * 0.4, h * 0.4, 2, 2);
}

function drawHouse(ctx, w, h) {
  ctx.fillStyle = '#f5d9a0'; ctx.fillRect(w * 0.12, h * 0.42, w * 0.76, h * 0.58);
  ctx.fillStyle = '#e0bc7a'; ctx.fillRect(w * 0.12, h * 0.42, 3, h * 0.58);
  ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.44); ctx.lineTo(w * 0.5, h * 0.12); ctx.lineTo(w * 0.94, h * 0.44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(w * 0.06, h * 0.44); ctx.lineTo(w * 0.5, h * 0.18); ctx.lineTo(w * 0.5, h * 0.44); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#92400e'; ctx.fillRect(w * 0.06, h * 0.42, w * 0.88, 4);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(w * 0.7, h * 0.16, 7, 12);
  ctx.fillStyle = '#451a03'; ctx.fillRect(w * 0.7, h * 0.16, 7, 3);
  ctx.fillStyle = '#7c2d12'; ctx.fillRect(w * 0.42, h * 0.62, 12, h * 0.38);
  ctx.fillStyle = '#92400e'; ctx.fillRect(w * 0.42, h * 0.62, 3, h * 0.38);
  ctx.fillStyle = '#fde047'; ctx.fillRect(w * 0.52, h * 0.78, 2, 2);
  ctx.fillStyle = '#3b1d5e'; ctx.fillRect(w * 0.2, h * 0.5, 12, 12); ctx.fillRect(w * 0.68, h * 0.5, 12, 12);
  ctx.fillStyle = '#fde047'; ctx.fillRect(w * 0.22, h * 0.52, 8, 8); ctx.fillRect(w * 0.7, h * 0.52, 8, 8);
  ctx.fillStyle = '#3b1d5e'; ctx.fillRect(w * 0.25, h * 0.52, 1, 8); ctx.fillRect(w * 0.22, h * 0.55, 8, 1); ctx.fillRect(w * 0.73, h * 0.52, 1, 8); ctx.fillRect(w * 0.7, h * 0.55, 8, 1);
}

function drawMountain(ctx, w, h) {
  ctx.fillStyle = '#5b6b8c'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.5, 0); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#47526e'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.5, 0); ctx.lineTo(w * 0.5, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8f0ff'; ctx.beginPath(); ctx.moveTo(w * 0.5, 0); ctx.lineTo(w * 0.62, h * 0.22); ctx.lineTo(w * 0.58, h * 0.22); ctx.lineTo(w * 0.5, h * 0.12); ctx.lineTo(w * 0.42, h * 0.22); ctx.lineTo(w * 0.38, h * 0.22); ctx.closePath(); ctx.fill();
}

function drawHill(ctx, w, h) {
  ctx.fillStyle = '#2e8b4a';
  ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.25, h * 0.2, w * 0.5, h * 0.5); ctx.quadraticCurveTo(w * 0.75, h * 0.8, w, h * 0.4); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3fae5a';
  ctx.beginPath(); ctx.moveTo(0, h); ctx.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.7); ctx.quadraticCurveTo(w * 0.85, h * 0.85, w, h * 0.6); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
}

function drawCloud(ctx, w, h) {
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(w * 0.3, h * 0.6, h * 0.4, 0, 7); ctx.arc(w * 0.55, h * 0.4, h * 0.5, 0, 7); ctx.arc(w * 0.78, h * 0.6, h * 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#cfe8ff'; ctx.fillRect(0, h * 0.85, w, h * 0.15);
}

function drawFlower(ctx, w, h) {
  ctx.fillStyle = '#2e8b4a'; ctx.fillRect(w / 2, h * 0.4, 1, h * 0.6);
  ctx.fillStyle = '#3fae5a'; ctx.fillRect(w / 2 - 2, h * 0.6, 2, 1);
  const cols = ['#ec4899', '#f59e0b', '#a855f7', '#f43f5e'];
  const c = cols[(Math.random() * cols.length) | 0];
  ctx.fillStyle = c; ctx.fillRect(w / 2 - 1, h * 0.2, 3, 3); ctx.fillRect(w / 2 - 2, h * 0.25, 5, 1); ctx.fillRect(w / 2 - 1, h * 0.18, 3, 1);
  ctx.fillStyle = '#fde047'; ctx.fillRect(w / 2, h * 0.27, 1, 1);
}

function drawFence(ctx, w, h) {
  ctx.fillStyle = '#a16207'; ctx.fillRect(2, 0, 3, h); ctx.fillRect(w - 5, 0, 3, h); ctx.fillRect(0, h * 0.4, w, 3); ctx.fillRect(0, h * 0.7, w, 3);
  ctx.fillStyle = '#78350f'; ctx.fillRect(2, 0, 1, h); ctx.fillRect(0, h * 0.4, w, 1);
}

function drawLantern(ctx, w, h) {
  ctx.fillStyle = '#3b1d5e'; ctx.fillRect(w / 2 - 1, 0, 2, h * 0.5);
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(w / 2 - 3, h * 0.5, 7, 7);
  ctx.fillStyle = '#fde047'; ctx.fillRect(w / 2 - 2, h * 0.55, 5, 5);
  ctx.fillStyle = '#fef3c7'; ctx.fillRect(w / 2 - 1, h * 0.6, 3, 3);
  ctx.fillStyle = '#3b1d5e'; ctx.fillRect(w / 2 - 3, h * 0.5 + 7, 7, 1);
}

function drawPortalFrame(ctx, w, h) {
  ctx.fillStyle = '#47526e';
  ctx.beginPath(); ctx.moveTo(w * 0.1, h); ctx.lineTo(w * 0.1, h * 0.3); ctx.arc(w * 0.5, h * 0.3, w * 0.4, Math.PI, 0); ctx.lineTo(w * 0.9, h); ctx.lineTo(w * 0.7, h); ctx.lineTo(w * 0.7, h * 0.35); ctx.arc(w * 0.5, h * 0.3, w * 0.2, 0, Math.PI, true); ctx.lineTo(w * 0.3, h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5b6b9c'; ctx.fillRect(w * 0.1, h * 0.3, 4, h * 0.7); ctx.fillRect(w * 0.86, h * 0.3, 4, h * 0.7);
  ctx.fillStyle = '#6b7b9c'; for (let y = h * 0.3; y < h; y += 6) { ctx.fillRect(w * 0.1, y, 4, 1); ctx.fillRect(w * 0.86, y, 4, 1); }
  ctx.fillStyle = '#f59e0b'; ctx.fillRect(w * 0.46, h * 0.24, w * 0.08, 6);
}

const scrollRows = [
  '.PPPPPP.',
  'PCWWWWCP',
  'PCWWWWCP',
  'PCWWWWCP',
  'PCWWWWCP',
  'PCWWWWCP',
  '.PPPPPP.',
  '........',
];

export function buildTextures(scene, playerOutfit, playerAccent) {
  addTexture(scene, 'player_idle', idleRows, { H: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent, B: '#3b1d5e' });
  addTexture(scene, 'player_walk1', walk1Rows, { H: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent, B: '#3b1d5e' });
  addTexture(scene, 'player_walk2', walk2Rows, { H: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent, B: '#3b1d5e' });
  addTexture(scene, 'player_jump', jumpRows, { H: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent, B: '#3b1d5e' });

  const npcs = {
    pixel: ['#f8fafc', '#64748b', '#475569'], data: ['#16a34a', '#fde047', '#14532d'], token: ['#92400e', '#fbbf24', '#451a03'],
    captain: ['#1d4ed8', '#facc15', '#1e3a8a'], hachmonit: ['#7c3aed', '#f0abfc', '#4c1d95'], nitzotz: ['#ec4899', '#fde047', '#831843'],
    magen: ['#0d9488', '#cbd5e1', '#134e4a'], king: ['#1e1b4b', '#facc15', '#0f0a2e'],
  };
  for (const [k, [o, a, hair]] of Object.entries(npcs)) addChibi(scene, 'npc_' + k, o, a, hair);

  addTexture(scene, 'betty', bettyRows, { K: '#0e7490', C: '#67e8f9', W: '#ffffff', B: '#1a1a2e' });

  canvasTex(scene, 'groundTile', 32, 32, drawGround);
  canvasTex(scene, 'platformTile', 32, 32, drawPlatform);
  canvasTex(scene, 'tree', 32, 40, drawTree);
  canvasTex(scene, 'bush', 32, 20, drawBush);
  canvasTex(scene, 'house', 48, 44, drawHouse);
  canvasTex(scene, 'mountain', 96, 64, drawMountain);
  canvasTex(scene, 'hill', 128, 48, drawHill);
  canvasTex(scene, 'cloud', 64, 28, drawCloud);
  canvasTex(scene, 'flower', 8, 16, drawFlower);
  canvasTex(scene, 'fence', 16, 24, drawFence);
  canvasTex(scene, 'lantern', 12, 24, drawLantern);
  canvasTex(scene, 'portalFrame', 32, 48, drawPortalFrame);
  addTexture(scene, 'scroll', scrollRows, { P: '#92400e', C: '#fde68a', W: '#1a1a2e' });

  const pix = scene.textures.createCanvas('pixel', 1, 1);
  pix.getContext().fillStyle = '#ffffff'; pix.getContext().fillRect(0, 0, 1, 1); pix.refresh();

  const sky = scene.textures.createCanvas('sky', 2, 256);
  const sctx = sky.getContext();
  const g = sctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#0e7490'); g.addColorStop(0.45, '#2dd4bf'); g.addColorStop(0.8, '#fcd9a0'); g.addColorStop(1, '#fde68a');
  sctx.fillStyle = g; sctx.fillRect(0, 0, 2, 256); sky.refresh();
}