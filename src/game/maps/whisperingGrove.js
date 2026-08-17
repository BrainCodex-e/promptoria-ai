// Whispering Grove — data-driven map definition.
// Coordinate convention: `y` = height above the bottom of the world.
// Vines/ropes are aligned so their x sits over a platform and their y-range
// crosses that platform's top — so the player can climb and step off onto
// something (the old layout had vines floating beside platforms with nothing
// to step onto, leaving the upper forest unreachable).
export const whisperingGrove = {
  id: 'whispering_grove',
  name: 'יער הלחישות',
  width: 3400,
  height: 1200,
  theme: 'forest',
  spawn: { x: 400, y: 180 }, // spawn above ground so gravity settles the player

  platforms: [
    { id: 'P1',  x1: 0,    x2: 3400, y: 80,   type: 'grass'   }, // main ground
    { id: 'P2',  x1: 200,  x2: 600,  y: 420,  type: 'branch'  }, // lower-left branch
    { id: 'P3',  x1: 300,  x2: 780,  y: 820,  type: 'branch'  }, // left canopy (hidden nest)
    { id: 'P4',  x1: 950,  x2: 1500, y: 350,  type: 'grass'   }, // central lower cliff
    { id: 'P5',  x1: 1200, x2: 1850, y: 620,  type: 'grass'   }, // central mid cliff
    { id: 'P6',  x1: 1900, x2: 2600, y: 380,  type: 'grass'   }, // right lower cliff
    { id: 'P7',  x1: 2550, x2: 3400, y: 820,  type: 'branch'  }, // right canopy
    { id: 'P8',  x1: 2750, x2: 3100, y: 950,  type: 'branch'  }, // highest right branch
    { id: 'P9',  x1: 2850, x2: 3400, y: 600,  type: 'grass'   }, // right mid cliff (corrupted heart)
    { id: 'P10', x1: 2500, x2: 2720, y: 700,  type: 'rock'    }, // small floating rock
    { id: 'P11', x1: 1550, x2: 1700, y: 700,  type: 'hidden'  }, // hidden platform (treasure)
  ],

  // Each climbable's x is inside a platform's x-range, and its y-range crosses
  // that platform's top — so you can climb and step off.
  climbables: [
    { id: 'V1', type: 'vine', x: 350,  y1: 80, y2: 820 }, // ground → P2(420) → P3(820)
    { id: 'R1', type: 'rope', x: 1300, y1: 80, y2: 620 }, // ground → P4(350) → P5(620)
    { id: 'V2', type: 'vine', x: 1950, y1: 80, y2: 380 }, // ground → P6(380)
    { id: 'R2', type: 'rope', x: 2900, y1: 80, y2: 820 }, // ground → P9(600) → P7(820)
    { id: 'V3', type: 'vine', x: 3000, y1: 80, y2: 950 }, // ground → P9(600) → P7(820) → P8(950)
  ],

  portals: [
    { id: 'start_wg_01', x: 40,   y: 40, destination: { map: 'town', portal: 'training' } },
    { id: 'exit_wg_01',  x: 3360, y: 40, destination: { map: 'whispering_grove_02', portal: 'start' } },
  ],

  npcs: [
    { id: 'lina', x: 1550, y: 80, npcKey: 'data', name: 'דאטה' },
  ],

  // Giant background trees (no collision). `height` is display height in px.
  trees: [
    { type: 'hollow', x: 500,  y: 80, height: 380 },
    { type: 'leafy',  x: 1100, y: 80, height: 420 },
    { type: 'leafy',  x: 2000, y: 80, height: 380 },
    { type: 'hollow', x: 2750, y: 80, height: 360 },
    { type: 'leafy',  x: 3300, y: 80, height: 400 },
  ],

  // Spawn zones: slimes spread across the ground (for the collect quests),
  // mushrooms on lower platforms, wisps flying mid-right, golems up high.
  monsterSpawns: [
    { id: 'm1a', x: 220,  y: 80,  type: 'slime',    range: 180, scale: 2 },
    { id: 'm1b', x: 450,  y: 80,  type: 'slime',    range: 180, scale: 2 },
    { id: 'm1c', x: 380,  y: 420, type: 'mushroom', range: 140, scale: 2 },
    { id: 'm1d', x: 760,  y: 80,  type: 'slime',    range: 160, scale: 2 },
    { id: 'm1e', x: 1100, y: 80,  type: 'slime',    range: 160, scale: 2 },
    { id: 'm1f', x: 1700, y: 80,  type: 'slime',    range: 160, scale: 2 },
    { id: 'm1g', x: 2200, y: 80,  type: 'slime',    range: 160, scale: 2 },
    { id: 'm2a', x: 1400, y: 350, type: 'boar',     range: 220, scale: 2.5 },
    { id: 'm2b', x: 2100, y: 300, type: 'wisp',     range: 260, height: 60 },
    { id: 'm2c', x: 2400, y: 260, type: 'wisp',     range: 200, height: 60 },
    { id: 'm3a', x: 2800, y: 820, type: 'golem',    range: 240, scale: 3.5 },
    { id: 'm3b', x: 3200, y: 600, type: 'golem',    range: 160, scale: 3.5 },
  ],

  chests: [
    { id: 'chest1', x: 1625, y: 700 }, // on the hidden platform P11
  ],

  // Dense environmental decoration (no collision).
  decorations: [
    { type: 'mushroom', x: 720,  y: 80 },
    { type: 'mushroom', x: 2800, y: 80 },
    { type: 'fern',     x: 1100, y: 80 },
    { type: 'fern',     x: 2400, y: 80 },
    { type: 'bush',     x: 400,  y: 80 },
    { type: 'bush',     x: 1800, y: 80 },
    { type: 'bush',     x: 3000, y: 80 },
    { type: 'rock',     x: 1700, y: 620 }, // on P5
    { type: 'rock',     x: 2950, y: 820 }, // on P7
    { type: 'mushroom', x: 1625, y: 700 }, // on P11
  ],
};