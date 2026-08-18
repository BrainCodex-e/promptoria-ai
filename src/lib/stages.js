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

export const STAGE1_QUESTION_POOL = [
  { id: 'verify', question: 'AI נתן תשובה שנשמעת בטוחה מאוד. מה כדאי לעשות?', options: ['לסמוך עליה מיד', 'לבדוק במקור אמין', 'לשתף מידע אישי'], answer: 'לבדוק במקור אמין' },
  { id: 'privacy', question: 'איזה מידע לא שולחים לצ׳אט AI?', options: ['נושא לתרגול', 'כתובת הבית והסיסמה', 'בקשה לסיפור'], answer: 'כתובת הבית והסיסמה' },
  { id: 'patterns', question: 'איך AI לומד בדרך כלל?', options: ['מדוגמאות ודפוסים', 'מקסם', 'הוא כבר יודע הכול'], answer: 'מדוגמאות ודפוסים' },
  { id: 'prompt', question: 'מה עוזר לקבל תשובה שימושית יותר?', options: ['פרומפט ברור עם מטרה', 'לכתוב רק עזרה', 'לשלוח סיסמה'], answer: 'פרומפט ברור עם מטרה' },
  { id: 'responsibility', question: 'מי אחראי לבדוק ולבחור את התוצאה?', options: ['האדם שמשתמש בכלי', 'רק המחשב', 'אף אחד'], answer: 'האדם שמשתמש בכלי' },
  { id: 'study', question: 'איך AI יכול לעזור בלמידה?', options: ['להכין שאלות תרגול שנבדוק', 'להיבחן במקומנו', 'להחליט הכול בשבילנו'], answer: 'להכין שאלות תרגול שנבדוק' },
];

export function pickStage1Questions(count = 3, random = Math.random) {
  const shuffled = [...STAGE1_QUESTION_POOL];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function isStage1QuizAnswerCorrect(question, answer) {
  return question?.answer === answer;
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
      { tag: 'כוח העל', text: 'אוטומציה גורמת למחשב לבצע בשבילנו משימות שחוזרות — בזמן הנכון ובלי שנזכור כל פעם.' },
      { tag: 'בחיים שלכם', text: 'אפשר לבנות תזכורת להכנת תיק, שגרת קריאה, רשימת מטלות או גיבוי קבצים.' },
      { tag: 'המשימה', text: 'בנו אוטומציה יומיומית עם טריגר ופעולה, ואז השתמשו באותו רעיון כדי לתקן את המכונה.' },
    ],
    recap: [
      'אוטומציה = טריגר שמתחיל את התהליך + פעולה שהמחשב מבצע.',
      'השתמשו בה לתזכורות, שגרות וגיבויים; AI נחוץ רק כשאחד הצעדים דורש יצירה או שיקול מידע.',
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
