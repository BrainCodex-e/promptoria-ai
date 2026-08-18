export const STAGE1_AI_FACTS = [
  'AI לומד מדוגמאות ומחפש בהן דפוסים — הוא לא חושב בדיוק כמו אדם.',
  'AI יכול לטעות גם כשהתשובה שלו נשמעת בטוחה, ולכן חשוב לבדוק מידע.',
  'לא משתפים עם AI שם מלא, כתובת, סיסמה או מידע אישי אחר.',
  'פרומפט ברור מסביר ל-AI מה המטרה, למי התשובה מיועדת ובאיזה פורמט לענות.',
  'AI הוא כלי עזר: האדם עדיין אחראי לבדוק, לבחור ולתקן את התוצאה.',
];

export const STAGE1_FACT_ITEMS = STAGE1_AI_FACTS.map((fact, index) => ({
  id: `ai-fact-${index + 1}`,
  name: ['גביש הדפוסים', 'גביש הבדיקה', 'גביש הפרטיות', 'גביש הפרומפט', 'גביש האחריות'][index],
  fact,
}));

export const STAGE1_QUIZ = {
  question: 'AI נתן תשובה שנשמעת בטוחה מאוד. מה כדאי לעשות?',
  options: [
    { id: 'trust', text: 'לסמוך עליה מיד כי AI נשמע בטוח' },
    { id: 'verify', text: 'לבדוק את המידע במקור אמין לפני שמשתמשים בו' },
    { id: 'share', text: 'לשלוח ל-AI מידע אישי כדי שישתכנע' },
  ],
  answer: 'verify',
};

export function isStage1QuizAnswerCorrect(answer) {
  return answer === STAGE1_QUIZ.answer;
}

// The 4-stage progression. The hub shows one portal per stage; only stage1 is
// available at the start. Completing a stage unlocks the next one. Status is
// derived from the player's `completed` array — there is no separate progress
// object to keep in sync.
export const STAGES = [
  {
    id: 'stage1',
    title: 'גבישי הידע',
    subtitle: 'AI Fact Hunt',
    emoji: '⚙',
    portalX: 280,
    color: 0x00f2ff,
    hint: 'הביסו יצורים ואספו 5 פריטי מידע לתרמיל',
    brief: [
      { tag: 'הסיפור', text: 'יצורי הערפל גנבו חמישה פריטים שמכילים עובדות חשובות על AI.' },
      { tag: 'המשימה', text: 'הביסו כל יצור בעזרת מקש J. כל יצור יפיל גביש ידע זוהר.' },
      { tag: 'חשוב', text: 'הקרב לא מספיק: אספו כל פריט לתרמיל, קראו את המידע, ואז ענו על שאלת הסיום.' },
    ],
    recap: STAGE1_AI_FACTS,
  },
  {
    id: 'stage2',
    title: 'אוטומציה',
    subtitle: 'Automation',
    emoji: '🔄',
    portalX: 720,
    color: 0xfacc15,
    hint: 'גשו לקונסולה ולחצו E',
    brief: [
      { tag: 'בעיה', text: 'מכונה מתקלקלת כי סדרת המתגים חוזרת על עצמה שוב ושוב.' },
      { tag: 'למה אוטומציה?', text: 'המשימה בנויה מכללים קבועים, צעדים חוזרים, קלט צפוי ופלט צפוי.' },
      { tag: 'הגישה', text: 'גלו את התבנית החוזרת, בצעו אותה פעם אחת ידנית, ואז הפעילו את מודול האוטומציה.' },
    ],
    recap: [
      'אותו תהליך מדויק חוזר שוב ושוב — ולכן כדאי לאטמט אותו.',
      'השתמשו באוטומציה לעבודה חוזרנית מבוססת-כללים.',
    ],
  },
  {
    id: 'stage3',
    title: 'חיפוש ושליפה',
    subtitle: 'Search / Retrieval',
    emoji: '🔎',
    portalX: 1160,
    color: 0x22c55e,
    hint: 'גשו לארכיון ולחצו E',
    brief: [
      { tag: 'בעיה', text: 'המכונה דורשת קוד הגדרה — אבל אנחנו לא יודעים אותו.' },
      { tag: 'הגישה הנכונה', text: 'חפשו בארכיון המידע. הקוד כבר קיים באחד הרשומות.' },
      { tag: 'למה?', text: 'התשובה כבר קיימת — אין צורך להמציא אותה או להסיק אותה מאפס.' },
    ],
    recap: [
      'התשובה כבר הייתה קיימת בארכיון — רק שלפתם אותה.',
      'כשהתשובה קיימת, שלפו אותה לפני שתנסו להסיק מאפס.',
    ],
  },
  {
    id: 'stage4',
    title: 'היסק AI',
    subtitle: 'AI Reasoning',
    emoji: '🧠',
    portalX: 1600,
    color: 0xa855f7,
    hint: 'גשו למתכנן המסלול ולחצו E',
    brief: [
      { tag: 'בעיה', text: 'מקטע פגוע עם מספר מסלולים אפשריים. אין כלל אחד קבוע שפותר.' },
      { tag: 'למה היסק?', text: 'הפתרון דורש שילוב מידע, שקלול של פשרות, השוואת אפשרויות ושיקול דעת.' },
      { tag: 'הגישה', text: 'קראו את הרמזים, שקלו את הגורמים (סכנה, זמן, אנרגיה, נזק) ובחרו את המסלול הבטוח.' },
    ],
    recap: [
      'שילבתם מספר גורמים ובחרתם את המסלול הבטוח ביותר.',
      'AI מועיל כשמשימה דורשת היסק על פני גורמים מרובים, לא רק ביצוע כלל קבוע.',
    ],
  },
];

export const AUTOMATION_SEQUENCE = [0, 2, 0, 4];

export function matchesAutomationSequence(code) {
  return String(code) === AUTOMATION_SEQUENCE.map(step => step + 1).join('');
}

export function matchesArchiveCode(code) {
  return String(code).replace(/\D/g, '') === '472';
}

// status: 'completed' | 'available' | 'locked'
export function stageStatus(completed, id) {
  if (!completed) completed = [];
  if (completed.includes(id)) return 'completed';
  const idx = STAGES.findIndex(s => s.id === id);
  if (idx <= 0) return 'available';
  return completed.includes(STAGES[idx - 1].id) ? 'available' : 'locked';
}

export function withCompletedStage(progress = {}, id) {
  const completed = progress.completed || [];
  return completed.includes(id) ? progress : { ...progress, completed: [...completed, id] };
}

export function hexFromInt(c) { return '#' + c.toString(16).padStart(6, '0'); }
