// Whispering Grove — data-driven map definition.
// Coordinate convention: `y` = height above the bottom of the world.
// The MapGenerator converts to screen coords via screenY = height - y.
export const whisperingGrove = {
  id: 'whispering_grove',
  name: 'יער הלחישות',
  width: 3400,
  height: 1200,
  theme: 'forest',
  spawn: { x: 120, y: 80 },

  // ~11 platforms: ground + low/mid/high routes + a hidden one.
  platforms: [
    { id: 'P1',  x1: 0,    x2: 3400, y: 80,   type: 'grass'   }, // main ground (low route)
    { id: 'P2',  x1: 200,  x2: 600,  y: 420,  type: 'branch'  }, // lower-left branch
    { id: 'P3',  x1: 300,  x2: 780,  y: 760,  type: 'branch'  }, // upper-left branch
    { id: 'P4',  x1: 950,  x2: 1500, y: 300,  type: 'grass'   }, // central lower cliff
    { id: 'P5',  x1: 1200, x2: 1850, y: 560,  type: 'grass'   }, // central mid cliff
    { id: 'P6',  x1: 1900, x2: 2600, y: 220,  type: 'grass'   }, // right lower cliff
    { id: 'P7',  x1: 2550, x2: 3400, y: 760,  type: 'branch'  }, // upper-right branch
    { id: 'P8',  x1: 2750, x2: 3100, y: 900,  type: 'branch'  }, // high right branch
    { id: 'P9',  x1: 2850, x2: 3400, y: 480,  type: 'grass'   }, // right mid cliff
    { id: 'P10', x1: 2500, x2: 2720, y: 120,  type: 'rock'    }, // small floating rock
    { id: 'P11', x1: 1550, x2: 1700, y: 700,  type: 'hidden'  }, // hidden platform (treasure)
  ],

  // Vines/ropes start at ground level so every route is reachable.
  climbables: [
    { id: 'V1', type: 'vine', x: 150,  y1: 80, y2: 760 },
    { id: 'R1', type: 'rope', x: 850,  y1: 80, y2: 760 },
    { id: 'V2', type: 'vine', x: 1750, y1: 80, y2: 760 },
    { id: 'R2', type: 'rope', x: 2650, y1: 80, y2: 760 },
    { id: 'V3', type: 'vine', x: 3150, y1: 80, y2: 900 },
  ],

  portals: [
    { id: 'start_wg_01', x: 40,   y: 40, destination: { map: 'town', portal: 'training' } },
    { id: 'exit_wg_01',  x: 3360, y: 40, destination: { map: 'whispering_grove_02', portal: 'start' } },
  ],

  npcs: [
    { id: 'lina', x: 1550, y: 80, npcKey: 'data', name: 'דאטה' },
  ],

  // Giant background trees (no collision) for forest depth.
  trees: [
    { type: 'hollow', x: 500,  y: 80, scale: 1.3 },
    { type: 'leafy',  x: 1100, y: 80, scale: 1.5 },
    { type: 'leafy',  x: 2000, y: 80, scale: 1.3 },
    { type: 'hollow', x: 2750, y: 80, scale: 1.2 },
    { type: 'leafy',  x: 3300, y: 80, scale: 1.4 },
  ],

  // Spawn zones: beginner (left/lower), intermediate (middle), stronger (upper/right).
  monsterSpawns: [
    { id: 'm1a', x: 220, y: 80,  type: 'slime',    range: 180, scale: 2 },
    { id: 'm1b', x: 450, y: 80,  type: 'slime',    range: 180, scale: 2 },
    { id: 'm1c', x: 380, y: 420, type: 'mushroom', range: 140, scale: 2 },
    { id: 'm2a', x: 1400, y: 560, type: 'boar',   range: 220, scale: 2 },
    { id: 'm2b', x: 2100, y: 260, type: 'wisp',    range: 260, scale: 2 },
    { id: 'm2c', x: 2400, y: 340, type: 'wisp',    range: 200, scale: 2 },
    { id: 'm3a', x: 2800, y: 760, type: 'golem',   range: 240, scale: 2 },
    { id: 'm3b', x: 3000, y: 480, type: 'golem',   range: 160, scale: 2 },
  ],

  chests: [
    { id: 'chest1', x: 1625, y: 700 }, // on the hidden platform P11
  ],

  // Dense environmental decoration (no collision).
  decorations: [
    { type: 'mushroom', x: 720,  y: 80 },
    { type: 'mushroom', x: 2800, y: 80 },
    { type: 'flower',   x: 1100, y: 80 },
    { type: 'flower',   x: 2400, y: 80 },
    { type: 'log',      x: 900,  y: 80 },
    { type: 'log',      x: 2600, y: 80 },
    { type: 'bush',     x: 400,  y: 80 },
    { type: 'bush',     x: 1800, y: 80 },
    { type: 'fern',     x: 1500, y: 80 },
    { type: 'fern',     x: 3000, y: 80 },
    { type: 'rock',     x: 1700, y: 560 },
    { type: 'rock',     x: 2950, y: 760 },
    { type: 'lantern',  x: 1000, y: 80 },
    { type: 'lantern',  x: 2700, y: 80 },
    { type: 'sign',     x: 1300, y: 80 },
    { type: 'stump',    x: 600,  y: 80 },
    { type: 'stump',    x: 2500, y: 80 },
    { type: 'crystal',  x: 1625, y: 700 },
  ],
};