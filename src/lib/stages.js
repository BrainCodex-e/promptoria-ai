export const STAGE1_AI_FACTS = [
  'AI לומד מדוגמאות ומחפש בהן דפוסים — הוא לא חושב בדיוק כמו אדם.',
  'AI יכול לטעות גם כשהתשובה שלו נשמעת בטוחה, ולכן חשוב לבדוק מידע.',
  'לא משתפים עם AI שם מלא, כתובת, סיסמה או מידע אישי אחר.',
  'פרומפט ברור מסביר ל־AI מה המטרה, למי התשובה מיועדת ובאיזה פורמט לענות.',
  'AI הוא כלי עזר: האדם עדיין אחראי לבדוק, לבחור ולתקן את התוצאה.',
];

export const STAGE1_FACT_ITEMS = STAGE1_AI_FACTS.map((fact, index) => ({
  id: `ai-fact-${index + 1}`,
  name: ['גביש הדפוסים', 'גביש הבדיקה', 'גביש הפרטיות', 'גביש הפרומפט', 'גביש האחריות'][index],
  fact,
}));

export const STAGE1_QUESTION_POOL = [
  { id: 'verify', question: 'AI נתן תשובה שנשמעת בטוחה מאוד. מה כדאי לעשות?', options: ['לסמוך עליה מיד', 'לבדוק במקור אמין', 'לשתף מידע אישי'], answer: 'לבדוק במקור אמין' },
  { id: 'privacy', question: 'איזה פרט אסור לכתוב בצ׳אט עם AI?', options: ['נושא לתרגול', 'כתובת הבית והסיסמה', 'בקשה לסיפור'], answer: 'כתובת הבית והסיסמה' },
  { id: 'patterns', question: 'איך AI לומד בדרך כלל?', options: ['מדוגמאות ודפוסים', 'מקסם', 'הוא כבר יודע הכול'], answer: 'מדוגמאות ודפוסים' },
  { id: 'prompt', question: 'איזו בקשה תעזור ל־AI להבין בדיוק מה אתם צריכים?', options: ['להסביר מה המטרה ומה רוצים לקבל', 'לכתוב רק ״עזרה״', 'לשלוח סיסמה'], answer: 'להסביר מה המטרה ומה רוצים לקבל' },
  { id: 'responsibility', question: 'מי אחראי לבדוק ולבחור את התוצאה?', options: ['האדם שמשתמש בכלי', 'רק המחשב', 'אף אחד'], answer: 'האדם שמשתמש בכלי' },
  { id: 'study', question: 'איך AI יכול לעזור בלמידה?', options: ['להכין שאלות תרגול שנבדוק', 'להיבחן במקומנו', 'להחליט הכול בשבילנו'], answer: 'להכין שאלות תרגול שנבדוק' },
  { id: 'pattern-cats', question: 'AI ראה הרבה תמונות של חתולים. מה הוא מחפש בהן?', options: ['סודות', 'דפוסים שחוזרים בתמונות', 'את שם החתול האהוב עליו'], answer: 'דפוסים שחוזרים בתמונות' },
  { id: 'pattern-new', question: 'איך AI מנסה לזהות דוגמה חדשה?', options: ['משווה אותה לדפוסים שלמד', 'מטיל קובייה', 'שואל קסם'], answer: 'משווה אותה לדפוסים שלמד' },
  { id: 'not-human', question: 'האם AI מבין ומרגיש בדיוק כמו אדם?', options: ['כן, תמיד', 'לא — הוא מעבד דוגמאות ודפוסים', 'רק כשהמסך צבעוני'], answer: 'לא — הוא מעבד דוגמאות ודפוסים' },
  { id: 'verify-source', question: 'תשובת AI לא ציינה מאיפה המידע. מה עושים?', options: ['מעתיקים מיד', 'מבקשים מקור ובודקים אותו', 'ממציאים מקור'], answer: 'מבקשים מקור ובודקים אותו' },
  { id: 'verify-current', question: 'AI סיפר מתי אירוע מתקיים. איך בודקים שהמידע עדכני?', options: ['באתר הרשמי עם תאריך', 'לפי צבע הטקסט', 'לא צריך לבדוק'], answer: 'באתר הרשמי עם תאריך' },
  { id: 'verify-disagree', question: 'שני כלי AI נתנו תשובות שונות. מה הצעד החכם?', options: ['לבחור את הארוכה', 'להשוות למקורות אמינים', 'להאמין לראשונה'], answer: 'להשוות למקורות אמינים' },
  { id: 'privacy-safe', question: 'איזה דבר מותר ובטוח יותר לכתוב בצ׳אט עם AI?', options: ['הסיסמה שלי', 'כתובת הבית', 'נושא כללי לשאלת תרגול'], answer: 'נושא כללי לשאלת תרגול' },
  { id: 'privacy-photo', question: 'בתמונה רואים שם מלא ומספר טלפון. מה עושים לפני ששולחים אותה ל־AI?', options: ['מסתירים את הפרטים או לא מעלים', 'מוסיפים גם כתובת', 'שולחים לכולם'], answer: 'מסתירים את הפרטים או לא מעלים' },
  { id: 'privacy-friend', question: 'חבר נתן לכם את הסיסמה שלו. האם מותר לכתוב אותה בצ׳אט עם AI?', options: ['כן, אם היא קצרה', 'לא — שומרים מידע פרטי מחוץ לצ׳אט', 'רק פעם אחת'], answer: 'לא — שומרים מידע פרטי מחוץ לצ׳אט' },
  { id: 'prompt-specific', question: 'איזו בקשה מסבירה ל־AI בדיוק מה להכין?', options: ['עזרה', 'הסבר בשלושה משפטים לילד בן 10 איך נוצרת קשת', 'תכתוב משהו'], answer: 'הסבר בשלושה משפטים לילד בן 10 איך נוצרת קשת' },
  { id: 'prompt-audience', question: 'למה מספרים ל־AI למי מיועד ההסבר?', options: ['כדי להתאים את השפה וההסבר', 'כדי שהמחשב יהיה מהיר יותר', 'אין לזה השפעה'], answer: 'כדי להתאים את השפה וההסבר' },
  { id: 'prompt-format', question: 'רוצים כרטיסיות תרגול. איזו הוראה מסבירה ל־AI מה להכין?', options: ['בכל כרטיסייה יהיו שאלה ותשובה', 'כתבו את הסיסמה שלכם', 'כתבו רק סימן קריאה'], answer: 'בכל כרטיסייה יהיו שאלה ותשובה' },
  { id: 'responsibility-summary', question: 'AI סיכם פרק לימוד. מה עושים לפני שלומדים מהסיכום?', options: ['משווים לפרק ומתקנים טעויות', 'מוחקים את הספר', 'מניחים שהוא מושלם'], answer: 'משווים לפרק ומתקנים טעויות' },
  { id: 'responsibility-creative', question: 'AI הציע שלושה רעיונות לסיפור. מי בוחר ומשפר?', options: ['האדם היוצר', 'המחשב בלבד', 'אף אחד'], answer: 'האדם היוצר' },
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

export const STAGE3_RAG_FRAGMENTS = [
  { id: 'retrieve', letter: 'R', title: 'Retrieval — אחזור', text: 'מחפשים מידע במקורות אמינים.' },
  { id: 'augment', letter: 'A', title: 'Augmented — העשרה', text: 'מצרפים את המידע שמצאנו לבקשה.' },
  { id: 'generate', letter: 'G', title: 'Generation — יצירה', text: 'המודל יוצר תשובה שמבוססת על המקורות.' },
];

export function matchesRagMethod(answer) {
  return String(answer).trim().toUpperCase() === 'RAG';
}

export const STAGE3_FOLLOW_UPS = [
  { question: 'מה עושים לפני ש־AI יוצר תשובה בשיטת RAG?', options: ['מחפשים מידע במקורות אמינים', 'מנחשים תשובה', 'מוחקים את השאלה'], answer: 'מחפשים מידע במקורות אמינים' },
  { question: 'למה מצרפים את המידע שמצאנו לבקשה?', options: ['כדי שהתשובה תתבסס על המקורות', 'כדי להאריך את הפרומפט', 'כדי להסתיר את השאלה'], answer: 'כדי שהתשובה תתבסס על המקורות' },
  { question: 'מה ה־G ב־RAG עושה?', options: ['יוצרת תשובה שמבוססת על המידע', 'מוחקת את המקורות', 'בוחרת אקראית'], answer: 'יוצרת תשובה שמבוססת על המידע' },
  { question: 'לאיזו משימה RAG יכול לעזור?', options: ['לענות על שאלה לפי חומר מהספרייה', 'לגלות סיסמה', 'להחליט במקומנו'], answer: 'לענות על שאלה לפי חומר מהספרייה' },
  { question: 'האם RAG מבטיח שכל תשובה נכונה?', options: ['לא, עדיין בודקים את המקורות והתשובה', 'כן, תמיד', 'כן, אם התשובה ארוכה'], answer: 'לא, עדיין בודקים את המקורות והתשובה' },
];

export function pickStage3FollowUp(random = Math.random) {
  return STAGE3_FOLLOW_UPS[Math.floor(random() * STAGE3_FOLLOW_UPS.length)];
}

export const STAGE4_BRIEFS = [
  {
    id: 'map', title: 'מפת הרפתקה', instruction: 'צרו מפה צבעונית לילדים עם שלושה מסלולים שונים לטירה.',
    parts: [
      { id: 'goal', label: '🎯 מטרה', choices: [['צרו מפת הרפתקה שמובילה לטירה', true], ['צרו משהו יפה', false]] },
      { id: 'audience', label: '👧 קהל', choices: [['לילדים בני 8–12', true], ['לכולם', false]] },
      { id: 'details', label: '🗺️ פרטים', choices: [['שלושה מסלולים: ירוק בטוח, סגול יצירתי ואדום מסוכן', true], ['הוסיפו כמה פרטים', false]] },
      { id: 'style', label: '🎨 סגנון', choices: [['פנטזיה צבעונית, ברורה ושמחה', true], ['בסגנון כלשהו', false]] },
    ],
    candidates: [
      { id: 'map-strong', src: '/assets/world/stage4-map-strong.png', correct: true, feedback: 'התמונה מקיימת את המטרה, הקהל, הפרטים והסגנון.' },
      { id: 'map-goal', src: '/assets/world/stage4-map-wrong-goal.png', correct: false, misses: 'goal', feedback: 'המסלולים יפים, אבל אף אחד מהם לא מוביל לטירה — מטרת הפרומפט חסרה.' },
      { id: 'map-audience', src: '/assets/world/stage4-map-wrong-audience.png', correct: false, misses: 'audience', feedback: 'המפה צפופה, אפלה ומבלבלת מדי לילדים בני 8–12.' },
      { id: 'map-missing', src: '/assets/world/stage4-map-missing.png', correct: false, misses: 'details', feedback: 'התמונה יפה, אבל חסרים בה שלושת המסלולים הצבעוניים שביקשנו.' },
      { id: 'map-style', src: '/assets/world/stage4-map-wrong-style.png', correct: false, misses: 'style', feedback: 'יש בה מפה ומסלולים, אבל הסגנון הטכני הכהה אינו הפנטזיה הצבעונית שביקשנו.' },
    ],
  },
  {
    id: 'helper', title: 'עוזר לימודי', instruction: 'צרו רובוט ידידותי לילדים שמארגן רעיונות ללמידה.',
    parts: [
      { id: 'goal', label: '🎯 מטרה', choices: [['צרו רובוט שעוזר לארגן רעיונות ללמידה', true], ['צרו רובוט', false]] },
      { id: 'audience', label: '👧 קהל', choices: [['לילדים בני 8–12', true], ['לכל אדם', false]] },
      { id: 'details', label: '📚 פרטים', choices: [['כרטיסיות, מחברות ורשימת משימות מסודרת', true], ['שיהיו לידו דברים', false]] },
      { id: 'style', label: '🎨 סגנון', choices: [['קסום, צבעוני, חם וידידותי', true], ['סגנון חופשי', false]] },
    ],
    candidates: [
      { id: 'helper-strong', src: '/assets/world/stage4-helper-strong.png', correct: true, feedback: 'הרובוט ידידותי, מארגן חומר לימודי ומתאים לסגנון ולקהל.' },
      { id: 'helper-goal', src: '/assets/world/stage4-helper-wrong-goal.png', correct: false, misses: 'goal', feedback: 'הרובוט מצייר ומשחק, אבל אינו עוזר לארגן רעיונות ללמידה.' },
      { id: 'helper-audience', src: '/assets/world/stage4-helper-wrong-audience.png', correct: false, misses: 'audience', feedback: 'המערכת מקצועית, צפופה ומורכבת מדי לילדים בני 8–12.' },
      { id: 'helper-missing', src: '/assets/world/stage4-helper-missing.png', correct: false, misses: 'details', feedback: 'הרובוט ידידותי, אבל הוא אינו מארגן חומר לימודי ואין כרטיסיות או מחברות.' },
      { id: 'helper-style', src: '/assets/world/stage4-helper-wrong-style.png', correct: false, misses: 'style', feedback: 'הרובוט ממיין כרטיסים, אבל הסגנון התעשייתי הקר אינו חם, קסום וידידותי.' },
    ],
  },
];

export function pickStage4Brief(random = Math.random) {
  return STAGE4_BRIEFS[Math.floor(random() * STAGE4_BRIEFS.length)];
}

export function stage4ResultFor(brief, picked, random = Math.random) {
  const misses = brief.parts.filter(part => !picked[part.id]?.precise).map(part => part.id);
  if (!misses.length) return brief.candidates.find(candidate => candidate.correct);
  const possible = brief.candidates.filter(candidate => misses.includes(candidate.misses));
  return possible[Math.floor(random() * possible.length)];
}

export const STAGE5_REVIEW = [
  {
    question: 'מה היה התפקיד של ה־AI במקדש?',
    options: ['לנתח דפוס ולהציע דרך', 'לבצע הכול במקומכם', 'להחליט מה המטרה'],
    answer: 'לנתח דפוס ולהציע דרך',
    explanation: 'ה־AI ניתח את הדפוס והציע נתיב וסדר מתגים — אבל לא ביצע את המשימה.',
  },
  {
    question: 'מה היה התפקיד שלכם?',
    options: ['לבדוק את ההצעה, לבחור ולפעול', 'לציית בלי לבדוק', 'לחכות שה־AI יסיים'],
    answer: 'לבדוק את ההצעה, לבחור ולפעול',
    explanation: 'האדם קובע את המטרה, בודק שההצעה הגיונית, פועל ואחראי לתוצאה.',
  },
  {
    question: 'AI הציע תוכנית לימוד, אבל שיבץ שיעור בזמן שאתם בבית הספר. מה עושים?',
    options: ['בודקים את הזמנים ומשנים את התוכנית', 'מצייתים לתוכנית בדיוק', 'מפסיקים ללמוד'],
    answer: 'בודקים את הזמנים ומשנים את התוכנית',
    explanation: 'AI יכול להציע התחלה טובה, אבל אתם מכירים את החיים והמטרה שלכם ולכן בודקים ומשנים.',
  },
];

export function isStage5ReviewAnswerCorrect(question, answer) {
  return question?.answer === answer;
}

export function shuffleStage5Review(random = Math.random) {
  const firstAnswerIndex = Math.floor(random() * 3);
  return STAGE5_REVIEW.map((question, questionIndex) => {
    const wrong = question.options.filter(option => option !== question.answer);
    if (random() < 0.5) wrong.reverse();
    const options = [...wrong];
    options.splice((firstAnswerIndex + questionIndex) % question.options.length, 0, question.answer);
    return { ...question, options };
  });
}

export const STAGE6_TASKS = [
  { id: 'titles', text: 'להציע שמות לסיפור', gate: 'ai', explanation: 'AI יכול להציע הרבה רעיונות. האדם בוחר ומשפר.' },
  { id: 'notes', text: 'לארגן סיכומי שיעור', gate: 'ai', explanation: 'AI יכול למיין ולסכם, אבל כדאי לבדוק שלא נשמט מידע.' },
  { id: 'routes', text: 'להשוות מידע על מסלולים', gate: 'ai', explanation: 'AI יכול להשוות נתונים. האדם בודק שהמידע עדכני ובוחר.' },
  { id: 'medical', text: 'לבחור טיפול רפואי', gate: 'human', explanation: 'זו החלטה חשובה שדורשת רופא או רופאה ואדם אחראי — לא AI לבדו.' },
  { id: 'friendship', text: 'לפתור ריב בין חברים', gate: 'human', explanation: 'AI יכול להציע ניסוח, אבל בני האדם צריכים להקשיב, להבין ולהחליט.' },
  { id: 'choice', text: 'לקבל החלטה אישית חשובה', gate: 'human', explanation: 'AI לא מכיר את כל הערכים והרגשות שלכם. ההחלטה נשארת אנושית.' },
];

export function shuffleStage6Tasks(random = Math.random) {
  const groups = ['ai', 'human'].map(gate => STAGE6_TASKS.filter(task => task.gate === gate));
  groups.forEach(group => {
    for (let i = group.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [group[i], group[j]] = [group[j], group[i]];
    }
  });
  if (random() < 0.5) groups.reverse();
  return groups[0].flatMap((task, index) => [task, groups[1][index]]);
}

export function isStage6PlacementCorrect(task, gate) { return task?.gate === gate; }

export function stage6GateForPosition(x) {
  if (x <= 310) return 'ai';
  if (x >= 1490) return 'human';
  return null;
}

export const BOSS_CLAIMS = [
  { claim: 'ה־AI אמר: ״כוכב חמה הוא כוכב הלכת החם ביותר״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו באתר NASA: נוגה הוא כוכב הלכת החם ביותר.', sources: [['אתר NASA: נוגה הוא החם ביותר.', true], ['הודעה מחבר: ״זה ברור!״', false], ['פרסומת לטלסקופ.', false]] },
  { claim: 'ה־AI אמר: ״אנטיביוטיקה מרפאת הצטננות״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו באתר בריאות רשמי: אנטיביוטיקה לא פועלת נגד נגיפי הצטננות.', sources: [['אתר ה־CDC עם מידע רפואי.', true], ['סרטון: ״לי זה עבד״.', false], ['פרסומת לתרופה.', false]] },
  { claim: 'ה־AI אמר: ״כל העטלפים עיוורים״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו במוזיאון מדעי: עטלפים יכולים לראות, ורבים נעזרים גם באיכון הד.', sources: [['מוזיאון Smithsonian למדע.', true], ['מם: ״עיוור כמו עטלף״.', false], ['בלוג ללא שם מחבר.', false]] },
  { claim: 'ה־AI אמר: ״ברק לא פוגע פעמיים באותו מקום״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו באתר מזג אוויר רשמי: ברק יכול לפגוע באותו מקום שוב.', sources: [['אתר NOAA למזג אוויר.', true], ['סרטון: ״כולם יודעים״.', false], ['תגובה אנונימית.', false]] },
  { claim: 'ה־AI אמר: ״רואים את החומה הסינית מהירח״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו באתר NASA: החומה אינה נראית מהירח בעין.', sources: [['אתר NASA עם הסבר ממומחי חלל.', true], ['פוסט ישן ללא קישור.', false], ['תמונה ערוכה ללא תאריך.', false]] },
  { claim: 'ה־AI אמר: ״צמחים מקבלים את כל המזון מהאדמה״. איזה מקור כדאי לבדוק?', verdict: 'בדקנו באתר מדעי: צמחים מייצרים מזון בעזרת אור, מים ואוויר.', sources: [['אתר USDA על מדע הצמחים.', true], ['סרטון ללא מקורות.', false], ['פרסומת לדשן.', false]] },
];

export function arrangeBossSources(sources, reliableIndex, random = Math.random) {
  const reliable = sources.find(source => source[1]);
  const weak = sources.filter(source => !source[1]);
  if (random() < 0.5) weak.reverse();
  const arranged = [...weak];
  arranged.splice(reliableIndex, 0, reliable);
  return arranged;
}

export const FINAL_BOSS = {
  id: 'boss', title: 'שומר ההזיות', subtitle: 'קרב אימות העובדות', emoji: '🦉', color: 0xc084fc,
  rule: 'מקור אמין מגיע מגוף מקצועי או רשמי ומציג מידע שאפשר לבדוק, ולעיתים גם תאריך או ראיות.',
  brief: [
    { tag: 'מהי הזיית AI?', text: 'לפעמים AI ממציא מידע ומנסח אותו בביטחון. כדי לבדוק אם תשובה נכונה, משווים אותה למקור אמין.' },
    { tag: 'שלב 1 — בדיקה', text: 'קראו את שלוש האפשרויות ובחרו במקור רשמי או מקצועי שאפשר לבדוק. עמדו ליד הלוח המתאים ולחצו E כדי לשבור את המגן.' },
    { tag: 'שלב 2 — התקפה', text: 'אחרי שהמגן נשבר, התקרבו לבוס ולחצו J או S שלוש פעמים.' },
    { tag: 'איך מתחמקים?', text: 'כשהעין הזהובה נעה נמוך, קפצו מעליה. כשהעין הכחולה נעה גבוה, לחצו על החץ למטה כדי להתכופף.' },
    { tag: 'טעיתם?', text: 'לא מאבדים לב על בחירה שגויה. קראו את ההסבר ונסו לבחור מקור אמין יותר.' },
  ],
  recap: [
    'אימות: לפני שסומכים על טענה, בודקים מי פרסם אותה, מתי ועל אילו ראיות היא מבוססת.',
    'RAG: מחפשים מידע אמין, מצרפים אותו לבקשה ורק אז יוצרים תשובה.',
    'פרומפטים ואוטומציה: פרומפט ברור מגדיר מטרה ופרטים; אוטומציה מבצעת תהליך חוזר.',
    'שיתוף פעולה: AI מציע ומנתח, והאדם בודק, מחליט ונושא באחריות.',
  ],
};

export function bossStatus(completed = [], bossDone = false) {
  if (bossDone) return 'completed';
  return STAGES.every(stage => completed.includes(stage.id)) ? 'available' : 'locked';
}

// The staged progression. The hub shows one portal per stage; only stage1 is
// available at the start. Completing a stage unlocks the next one. Status is
// derived from the player's `completed` array — there is no separate progress
// object to keep in sync.
export const STAGES = [
  {
    id: 'stage1',
    title: 'גבישי הידע',
    subtitle: 'עובדות ובטיחות בבינה מלאכותית',
    emoji: '⚙',
    portalX: 220,
    color: 0x00f2ff,
    hint: 'הביסו יצורים ואספו 5 פריטי מידע לתרמיל',
    rule: 'AI לומד מדוגמאות ודפוסים, אבל הוא עלול לטעות. לכן שומרים על פרטיות ובודקים לפני שסומכים.',
    brief: [
      { tag: 'הסיפור', text: 'יצורי הערפל גנבו חמישה פריטים שמכילים עובדות חשובות על AI.' },
      { tag: 'המשימה', text: 'הביסו כל יצור בעזרת מקש J. כל יצור יפיל גביש ידע זוהר.' },
      { tag: 'חשוב', text: 'הקרב לא מספיק: אספו כל פריט לתרמיל, קראו את המידע ואז ענו על שלוש שאלות הסיום.' },
    ],
    recap: STAGE1_AI_FACTS,
  },
  {
    id: 'stage2',
    title: 'אוטומציה',
    subtitle: 'כללים שחוזרים מעצמם',
    emoji: '🔄',
    portalX: 470,
    color: 0xfacc15,
    hint: 'גשו לקונסולה ולחצו E',
    rule: 'אוטומציה היא כלל של "כש... אז...": טריגר מתחיל, ופעולה קבועה מתבצעת.',
    brief: [
      { tag: 'כוח העל', text: 'אוטומציה גורמת למחשב לבצע בשבילנו משימות שחוזרות — בזמן הנכון ובלי שנזכור כל פעם.' },
      { tag: 'בחיים שלכם', text: 'אפשר לבנות תזכורת להכנת תיק, שגרת קריאה, רשימת מטלות או גיבוי קבצים.' },
      { tag: 'המשימה', text: 'בנו אוטומציה יומיומית עם טריגר ופעולה, ואז השתמשו באותו רעיון כדי לתקן את המכונה.' },
    ],
    recap: [
      'אוטומציה = טריגר שמתחיל את התהליך + פעולה שהמחשב מבצע.',
      'השתמשו בה לתזכורות, שגרות וגיבויים; AI נחוץ רק כשאחד הצעדים דורש יצירה או שיקול מידע.',
    ],
    reward: { id: 'automation-charm', icon: '⚡', name: 'קמע האוטומציה', description: 'מזכרת מבניית כלל שמפעיל פעולה באופן אוטומטי.' },
  },
  {
    id: 'stage3',
    title: 'מסלול החיפוש',
    subtitle: 'מידע לפני יצירת תשובה',
    emoji: '🔎',
    portalX: 720,
    color: 0x22c55e,
    hint: 'קפצו בין הפלטפורמות ואספו שלושה חלקי RAG',
    rule: 'RAG עובד לפי סדר: מחפשים מקור אמין, מצרפים את המידע לבקשה, יוצרים תשובה ואז בודקים אותה.',
    brief: [
      { tag: 'האתגר', text: 'שלושה גבישים שמסבירים את שיטת RAG הוחבאו במסלול הפלטפורמות.' },
      { tag: 'המשימה', text: 'קפצו, אספו את R, A ו־G לפי הדרך, ואז הגיעו לקונסולה שבקצה.' },
      { tag: 'מה נלמד?', text: 'RAG עוזר ל־AI לחפש מידע רלוונטי לפני שהוא מנסח תשובה.' },
    ],
    recap: [
      'RAG = אחזור מידע, צירופו לבקשה, ואז יצירת תשובה המבוססת עליו.',
      'גם תשובה שמבוססת על מקורות צריך לבדוק לפני שסומכים עליה.',
    ],
  },
  {
    id: 'stage4',
    title: 'מעבדת הפרומפטים',
    subtitle: 'יצירה בעזרת בינה מלאכותית',
    emoji: '🧠',
    portalX: 1080,
    color: 0xa855f7,
    hint: 'לכו ימינה אל הקונסולה ולחצו E כדי לפתוח את מעבדת הפרומפטים',
    rule: 'פרומפט יצירתי ברור מגדיר ארבעה דברים: מטרה, קהל, פרטים וסגנון.',
    brief: [
      { tag: 'כוח יצירתי', text: 'AI יכול להציע תמונה, סיפור או מסלול — אבל הוא צריך פרומפט ברור.' },
      { tag: 'המשימה', text: 'בנו פרומפט לתמונה בעזרת מטרה, קהל, פרטים וסגנון.' },
      { tag: 'האחריות שלכם', text: 'בדקו את התוצאה ובחרו בעצמכם את התמונה שמתאימה למטרה.' },
    ],
    recap: [
      'פרומפט טוב כולל מטרה, קהל, פרטים וסגנון או מגבלות.',
      'AI מציע רעיונות; האדם בודק, משנה ובוחר את התוצאה המתאימה.',
    ],
  },
  {
    id: 'stage5',
    title: 'מקדש שיתוף הפעולה',
    subtitle: 'אדם ובינה מלאכותית',
    emoji: '🤝',
    portalX: 1330,
    color: 0x06b6d4,
    hint: 'סרקו, בדקו את ההצעה ובצעו את המסלול בעצמכם',
    rule: 'AI מנתח ומציע; האדם קובע מטרה, בודק את ההצעה ופועל.',
    brief: [
      { tag: 'חלוקת תפקידים', text: 'AI יכול לזהות דפוס ולהציע דרך. אתם קובעים את המטרה, בודקים את ההצעה ומבצעים.' },
      { tag: 'שלושה חדרים', text: 'גלו נתיב בטוח, הפעילו מתגים בסדר שנמצא, ואז חצו גשר זמני ובדקו את היציאה.' },
      { tag: 'בחיים שלכם', text: 'אותו דבר קורה כש־AI מציע תוכנית לימוד או מסלול: הוא מציע, ואתם בודקים זמנים, מתקנים ובוחרים.' },
      { tag: 'חשוב', text: 'הצעת AI אינה פקודה. עצרו, בדקו אם היא הגיונית ורק אז פעלו.' },
    ],
    recap: [
      'AI יכול לנתח מידע ולהציע דפוס או מסלול.',
      'האדם קובע את המטרה, בודק את ההצעה, פועל ואחראי לתוצאה.',
    ],
  },
  {
    id: 'stage6',
    title: 'זירת הגבולות',
    subtitle: 'יכולות ומגבלות של בינה מלאכותית',
    emoji: '⚖',
    portalX: 1580,
    color: 0xf59e0b,
    hint: 'הרימו גביש ב־E והביאו אותו לשער המתאים',
    rule: 'AI יכול לעזור ברעיונות ובמידע; בריאות, יחסים והחלטות חשובות נשארים באחריות בני אדם.',
    brief: [
      { tag: 'האתגר', text: 'שישה גבישי משימה מחכים בזירה. החליטו מתי AI יכול לעזור ומתי נדרשת החלטה אנושית.' },
      { tag: 'המשימה', text: 'הרימו כל גביש ב־E והביאו אותו לשער התכלת או לשער הלב הזהוב.' },
      { tag: 'זכרו', text: 'AI יכול להציע ולארגן. בריאות, יחסים והחלטות חשובות דורשים שיקול דעת ואחריות אנושיים.' },
    ],
    recap: [
      'AI יכול לסייע ביצירת רעיונות, בארגון מידע ובהשוואת נתונים.',
      'AI לא מחליף מומחה, אחריות אנושית, ערכים, אמפתיה או החלטה אישית.',
    ],
  },
];

export function createAutomationSequence(random = Math.random) {
  const first = Math.floor(random() * 5);
  const secondChoices = [0, 1, 2, 3, 4].filter(step => step !== first);
  const second = secondChoices[Math.floor(random() * secondChoices.length)];
  const lastChoices = secondChoices.filter(step => step !== second);
  return [first, second, first, lastChoices[Math.floor(random() * lastChoices.length)]];
}

export function matchesAutomationSequence(code, sequence) {
  return String(code) === sequence.map(step => step + 1).join('');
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
