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

const TOP = [
  '....AAAA....',
  '...AAAAAA...',
  '..AASSSSAA..',
  '..KSSSSSSK..',
  '..KSEESSEK..',
  '..KSSSSSSK..',
  '..KSSSSSSK..',
  '...KSSSSK...',
  '..KOOOOOOK..',
  '.KOOOOOOOOK.',
  '.KOOOOOOOOK.',
  '.KOOOOOOOOK.',
  '..KOOOOOOK..',
  '..KOOOOOOK..',
];
const idleRows = [...TOP, '.KKOOOOOKK.', '...KK..KK...', '...KK..KK...', '...KK..KK...'];
const walk1Rows = [...TOP, '.KKOOOOOKK.', 'KK......KK..', 'KK......KK..', '.KK.....KK..'];
const walk2Rows = [...TOP, '.KKOOOOOKK.', '.KK......KK', '.KK......KK', '..KK.....KK'];
const jumpRows = [
  'KK.AAAAAA.KK',
  'K.AAAAAAAA.K',
  '..AASSSSAA..',
  '..KSSSSSSK..',
  '..KSEESSEK..',
  '..KSSSSSSK..',
  '..KSSSSSSK..',
  '...KSSSSK...',
  '..KOOOOOOK..',
  '.KOOOOOOOOK.',
  '.KOOOOOOOOK.',
  '..KOOOOOOK..',
  '..KOOOOOOK..',
  '..KOOOOOOK..',
  '.KKOOOOOKK..',
  '..KKOOOOKK..',
  '...KK..KK...',
  '...KK..KK...',
];

function addChibi(scene, key, outfit, accent) {
  addTexture(scene, key, key.startsWith('player_jump') ? jumpRows : idleRows, {
    K: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: outfit, A: accent,
  });
}

const bettyRows = [
  '..KKKK..',
  '.KCCCCK.',
  'KCWWWWCK',
  'KCEWWECK',
  'KCWWWWCK',
  '.KCCCCK.',
  '.KCCCCK.',
  '..KKKK..',
];
const treeRows = [
  '....GGGG....',
  '...GGggGG...',
  '..GggggggG..',
  '.GggggggggG.',
  'GGggggggggGG',
  '.GggggggggG.',
  '..GggggggG..',
  '...GggggG...',
  '....BBBB....',
  '....BBBB....',
  '....BBBB....',
  '....BBBB....',
];
const bushRows = ['..GGGGGG..', '.GGGGGGGGG.', 'GGGGGGGGGG', '.GGGGGGGGG.', '..GGGGGG..'];
const houseRows = [
  '.......RR.......',
  '......RRRR......',
  '.....RRRRRR.....',
  '....RRRRRRRR....',
  '...RRRRRRRRRR...',
  '..RRRRRRRRRRRR..',
  '.RRRRRRRRRRRRRR.',
  'WWWWWWWWWWWWWWWW',
  'WKKWWWWWWKKWWWWW',
  'WKKWWWWWWKKWWWWW',
  'WWWWWWWWWWWWWWWW',
  'WWKKWWWWWWKKWWWW',
  'WWKKWWWWWWKKWWWW',
  'WWWWWWDDWWWWWWWW',
  'WWWWWWDDWWWWWWWW',
  'WWWWWWDDWWWWWWWW',
];
const groundRows = [
  'GGGGGGGGGGGGGGGG',
  'GGGGGGGGGGGGGGGG',
  'GGggGGggGGggGGgg',
  'gggggggggggggggg',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
];
const platformRows = [
  'GGGGGGGGGGGGGGGG',
  'GGggGGggGGggGGgg',
  'gggggggggggggggg',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBdBBdBBdBBdBBdB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
];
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
const mountainRows = [
  '.......mm.......',
  '......mMMm......',
  '.....mMMMMm.....',
  '....mMMMMMMm....',
  '...mMMMMMMMMm...',
  '..mMMMMMMMMMMm..',
  '.mMMMMMMMMMMMMm.',
  'mmMMMMMMMMMMMMmm',
];
const cloudRows = [
  '....CCCCC.....',
  '..CCCCCCCCC...',
  'CCCCCCCCCCCCC.',
  '.CCCCCCCCCCC..',
  '...CCCCCCC....',
];

export function buildTextures(scene, playerOutfit, playerAccent) {
  addTexture(scene, 'player_idle', idleRows, { K: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent });
  addTexture(scene, 'player_walk1', walk1Rows, { K: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent });
  addTexture(scene, 'player_walk2', walk2Rows, { K: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent });
  addTexture(scene, 'player_jump', jumpRows, { K: '#2d1b4e', S: '#fbcfa6', E: '#1a1a2e', O: playerOutfit, A: playerAccent });

  const npcs = {
    pixel: ['#f8fafc', '#64748b'], data: ['#16a34a', '#14532d'], token: ['#92400e', '#fbbf24'],
    captain: ['#1d4ed8', '#facc15'], hachmonit: ['#7c3aed', '#f0abfc'], nitzotz: ['#ec4899', '#fde047'],
    magen: ['#0d9488', '#cbd5e1'], king: ['#1e1b4b', '#facc15'],
  };
  for (const [k, [o, a]] of Object.entries(npcs)) addChibi(scene, 'npc_' + k, o, a);

  addTexture(scene, 'betty', bettyRows, { K: '#0e7490', C: '#67e8f9', W: '#ffffff', E: '#1a1a2e' });
  addTexture(scene, 'tree', treeRows, { G: '#22c55e', g: '#15803d', B: '#92400e' });
  addTexture(scene, 'bush', bushRows, { G: '#16a34a' });
  addTexture(scene, 'house', houseRows, { R: '#dc2626', W: '#fef3c7', K: '#1a1a2e', D: '#92400e' });
  addTexture(scene, 'groundTile', groundRows, { G: '#22c55e', g: '#16a34a', B: '#78350f', d: '#451a03' });
  addTexture(scene, 'platformTile', platformRows, { G: '#22c55e', g: '#16a34a', B: '#78350f', d: '#451a03' });
  addTexture(scene, 'scroll', scrollRows, { P: '#92400e', C: '#fde68a', W: '#1a1a2e' });
  addTexture(scene, 'mountain', mountainRows, { m: '#4c1d95', M: '#7c3aed' });
  addTexture(scene, 'cloud', cloudRows, { C: '#ffffff' });

  const pix = scene.textures.createCanvas('pixel', 1, 1);
  pix.getContext().fillStyle = '#ffffff'; pix.getContext().fillRect(0, 0, 1, 1); pix.refresh();

  const sky = scene.textures.createCanvas('sky', 2, 256);
  const sctx = sky.getContext();
  const g = sctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#7dd3fc'); g.addColorStop(0.6, '#bae6fd'); g.addColorStop(1, '#e0f2fe');
  sctx.fillStyle = g; sctx.fillRect(0, 0, 2, 256); sky.refresh();
}