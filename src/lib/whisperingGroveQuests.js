// Whispering Grove — 6-stage MMORPG-style quest chain.
// Each stage has objectives (kill / collect / reach / interact / elite) that the
// player completes in the world, then RETURNS to the Forest Guide (דאטה) to turn
// in and receive the next stage. The reward is NOT granted on kill-counter; it is
// granted on turn-in at the NPC. Completing stage 6 completes the region and
// unlocks the road to Whispering Grove 02.
//
// Coordinate convention for locations/objects: `y` = height above the bottom
// (same as the map data). MapScene converts to world coords via sy = H - y.

export const WG_QUESTS = [
  {
    id: 1, title: 'ברוכים הבאים ליער', summary: 'היכרות ראשונית עם היער ושומרתו.',
    objectives: [
      { kind: 'reach', location: 'west', text: 'חקרו את הצד המערבי של יער הלחישות' },
    ],
    turnIn: 'חזרו לדאטה וספרו לה מה ראיתם',
  },
  {
    id: 2, title: 'רירבים מוזרים', summary: 'קרב + איסוף דגימות ממפלצות.',
    objectives: [
      { kind: 'kill', monster: 'slime', count: 6, text: 'הביסו 6 רירבים נבטים' },
      { kind: 'collect', item: 'sap', count: 3, dropChance: 0.3, fromKill: 'slime', text: 'אספו 3 טיפות שרף מושחת (30% מהרירבים)' },
    ],
    turnIn: 'החזירו את דגימות השרף לדאטה',
  },
  {
    id: 3, title: 'סימני השחתה', summary: 'חקרו מספר מיקומים ברחבי היער.',
    objectives: [
      { kind: 'reach', location: 'west', text: 'חקרו את המערב' },
      { kind: 'reach', location: 'center', text: 'חקרו את מרכז היער' },
      { kind: 'reach', location: 'east', text: 'חקרו את המזרח' },
    ],
    turnIn: 'חזרו לדאטה ודווחו על סימני ההשחתה',
  },
  {
    id: 4, title: 'אל תוך החופה', summary: 'טפסו לפלטפורמות הגבוהות וגלו מיקום נסתר.',
    objectives: [
      { kind: 'reach', location: 'canopy', text: 'טפסו לחופה הגבוהה (גובה מעל 700)' },
      { kind: 'interact', object: 'hidden_nest', text: 'מצאו ובחנו את הקן הנסתר' },
    ],
    turnIn: 'חזרו לדאטה וספרו על התגלית',
  },
  {
    id: 5, title: 'שורשים מושחתים', summary: 'קרב, איסוף חומרים וטיהור עצים.',
    objectives: [
      { kind: 'kill', monster: 'slime', count: 8, text: 'הביסו 8 נבטים מושחתים' },
      { kind: 'collect', item: 'root', count: 5, dropChance: 0.4, fromKill: 'slime', text: 'אספו 5 שורשים מושחתים (40% מהרירבים)' },
      { kind: 'interact', object: 'corrupted_1', text: 'טהרו את העץ המושחת הראשון' },
      { kind: 'interact', object: 'corrupted_2', text: 'טהרו את העץ המושחת השני' },
    ],
    turnIn: 'חזרו לדאטה עם השורשים והבשורה',
  },
  {
    id: 6, title: 'השומר הקדמון', summary: 'משימה סופית רב-שלבית עם קרב אליט.',
    objectives: [
      { kind: 'reach', location: 'heart', text: 'הגיעו אל לב ההשחתה במזרח היער' },
      { kind: 'interact', object: 'corrupted_heart', text: 'געו בלב המושחת — זה יזמן את השומר' },
      { kind: 'elite', text: 'הביסו את הרירב הקדמון המושחת' },
    ],
    turnIn: 'חזרו לדאטה והחזירו את השלום ליער',
  },
];

// Reach zones, in world coordinates (player.x / player.y). player.y is world-y
// from the top, so "high up" = small y.
export const WG_LOCATIONS = {
  west:   { xMin: 0,    xMax: 600 },
  center: { xMin: 1200, xMax: 1800 },
  east:   { xMin: 2600, xMax: 3400 },
  canopy: { yMax: 500 },                 // player.y < 500 → high platform
  heart:  { xMin: 2850, xMax: 3400, yMax: 760 },
};

// Interact objects, in map convention (y = height above bottom).
export const WG_OBJECTS = [
  { id: 'hidden_nest',      x: 540,  y: 760, label: 'קן נסתר' },
  { id: 'corrupted_1',      x: 1350, y: 560, label: 'עץ מושחת' },
  { id: 'corrupted_2',      x: 2700, y: 760, label: 'עץ מושחת' },
  { id: 'corrupted_heart',  x: 3100, y: 480, label: 'לב ההשחתה' },
];

export function currentStage(wg) {
  if (!wg || wg.stage < 1 || wg.stage > 6) return null;
  return WG_QUESTS[wg.stage - 1];
}

export function isStageReady(stage, p) {
  if (!stage) return false;
  return stage.objectives.every(obj => {
    if (obj.kind === 'kill') return (p.kills || 0) >= obj.count;
    if (obj.kind === 'collect') return (p.collected || 0) >= obj.count;
    if (obj.kind === 'reach') return (p.locations || []).includes(obj.location);
    if (obj.kind === 'interact') return (p.objects || []).includes(obj.object);
    if (obj.kind === 'elite') return !!p.elite;
    return false;
  });
}

export function objectiveStatus(obj, p) {
  if (obj.kind === 'kill') return { done: (p.kills || 0) >= obj.count, text: `${Math.min(p.kills || 0, obj.count)}/${obj.count}` };
  if (obj.kind === 'collect') return { done: (p.collected || 0) >= obj.count, text: `${Math.min(p.collected || 0, obj.count)}/${obj.count}` };
  if (obj.kind === 'reach') return { done: (p.locations || []).includes(obj.location), text: (p.locations || []).includes(obj.location) ? 'נחקר' : 'לא נחקר' };
  if (obj.kind === 'interact') return { done: (p.objects || []).includes(obj.object), text: (p.objects || []).includes(obj.object) ? 'בוצע' : 'ממתין' };
  if (obj.kind === 'elite') return { done: !!p.elite, text: p.elite ? 'מנוצח' : 'לא מנוצח' };
  return { done: false, text: '' };
}