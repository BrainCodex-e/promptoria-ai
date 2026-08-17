// Whispering Grove — map-level quest data (locations + interact objects).
// The educational quest content lives in src/lib/curriculum.js.
// Coordinate convention: `y` = height above the bottom (same as the map data).
// MapScene converts to world coords via sy = H - y.

export const WG_LOCATIONS = {
  west:   { xMin: 0,    xMax: 600 },
  center: { xMin: 1200, xMax: 1800 },
  east:   { xMin: 2600, xMax: 3400 },
  canopy: { yMax: 500 },                 // player.y < 500 → high platform
  heart:  { xMin: 2850, xMax: 3400, yMax: 760 },
};

// Interact objects, in map convention (y = height above bottom).
// hidden_nest (canopy) spawns the "Unseen Specimen" elite in quest 4.
// corrupted_heart (east) spawns the "Ancient Guardian" elite in quest 6.
export const WG_OBJECTS = [
  { id: 'hidden_nest',     x: 540,  y: 760, label: 'קן נסתר' },
  { id: 'corrupted_heart', x: 3100, y: 480, label: 'לב ההשחתה' },
];