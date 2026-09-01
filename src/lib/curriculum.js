// Whispering Grove — educational quest curriculum.
// Each quest teaches one or more AI/ML concepts through a step flow:
//   teach → question → gameplay → apply → feedback → turn-in
// The educational material is the core progression; combat/exploration are the
// gameplay wrapper. Rewards are granted on turn-in at the Forest Guide (דאטה),
// never automatically on a kill counter. Completing all 6 quests completes the
// training region and unlocks the road to Whispering Grove 02.

// ── Concepts (AI learning path) ─────────────────────────────────────────────
export const CONCEPTS = {
  what_is_ai: {
    id: 'what_is_ai', title: 'מהי בינה מלאכותית?',
    short: 'AI הוא תחום העוסק במערכות שמבצעות משימות שדורשות בדרך כלל אינטליגנציה אנושית. לא כל מערכת חכמה היא AI.',
    example: 'זיהוי תמונות, תרגום אוטומטי, מערכות המלצה.',
  },
  ai_vs_ml: {
    id: 'ai_vs_ml', title: 'AI מול למידת מכונה',
    short: 'AI הוא מושג רחב. למידת מכונה (ML) היא ענף שבו מערכות לומדות דפוסים מנתונים, במקום לתכנת כל כלל ידנית.',
    example: 'פילטר ספאם שמשתפר ככל שהוא רואה יותר מיילים.',
  },
  data_datasets: {
    id: 'data_datasets', title: 'נתונים ומאגרי נתונים',
    short: 'נתונים הם הבסיס ללמידת מכונה. מאגר נתונים (dataset) הוא אוסף של דוגמאות שממנו המודל לומד.',
    example: 'טבלה של 100 צמחים עם מאפייניהם וסיווג הרעילות שלהם.',
  },
  features_labels: {
    id: 'features_labels', title: 'מאפיינים ותוויות',
    short: 'מאפיינים (features) הם המידע שמוזן למודל. תווית (label) היא התשובה או המטרה המשויכת לדוגמה.',
    example: 'לחיזוי מחיר בית: גודל, חדרים ומיקום הם מאפיינים; המחיר הוא התווית.',
  },
  supervised_learning: {
    id: 'supervised_learning', title: 'למידה מונחית',
    short: 'בלמידה מונחית (supervised), המודל לומד מדוגמאות בעלות תווית ידועה כדי לחזות תוויות לדוגמאות חדשות.',
    example: 'אימון על הודעות מתויגות כספאם או לא כספאם כדי לסווג הודעות חדשות.',
  },
  training_inference: {
    id: 'training_inference', title: 'אימון מול הסקה',
    short: 'אימון (training) = למידת הפרמטרים מהנתונים. הסקה (inference) = שימוש במודל המאומן לחיזוי על קלט חדש.',
    example: 'אימון מודל לחיזוי מזג האוויר, ואז שימוש יומיומי בו כדי לחזות את מזג האוויר למחר.',
  },
  classification_regression: {
    id: 'classification_regression', title: 'סיווג ורגרסיה',
    short: 'סיווג (classification) מחזיר קטגוריה דיסקרטית. רגרסיה (regression) מחזירה ערך מספרי רציף.',
    example: 'סיווג: בטוח או מסוכן. רגרסיה: מחיר בית בשקלים.',
  },
  generalization: {
    id: 'generalization', title: 'גנרליזציה',
    short: 'גנרליזציה היא יכולת המודל להצליח גם על דוגמאות חדשות שלא ראה באימון. זה המבחן האמיתי, לא שינון נתוני האימון.',
    example: 'מודל שמזהה כלבים חדשים, לא רק את אלו מתמונות האימון.',
  },
};

export const CONCEPT_ORDER = [
  'what_is_ai', 'ai_vs_ml', 'data_datasets', 'features_labels',
  'supervised_learning', 'training_inference', 'classification_regression', 'generalization',
];

export const KNOWLEDGE_STATES = ['notIntroduced', 'introduced', 'practiced', 'mastered'];
export const KNOWLEDGE_LABEL = {
  notIntroduced: 'טרם נלמד', introduced: 'הוצג', practiced: 'תורגל', mastered: 'נלמד היטב',
};

// ── Quest definitions ──────────────────────────────────────────────────────
// Step types:
//   { type:'teach', lines:[..], concept?:id }            short dialogue beat
//   { type:'question'|'apply'|'recall', q:{...}, concept?:id }
//   { type:'gameplay', objective:{...}, text }           go do in the world, then return
//   { type:'turnin', summary:[..], masterConcepts:[id] } reward + advance
// Question shape:
//   { prompt, answers:[{key,text}], correct, correctExplanation, wrong:{key:explanation} }

export const WG_EDU_QUESTS = [
  {
    id: 1, title: 'מהי בינה מלאכותית?', concept: 'what_is_ai',
    summary: 'היכרות ראשונית עם AI וההבדל בינו לבין למידת מכונה.',
    masterConcepts: ['what_is_ai', 'ai_vs_ml'],
    steps: [
      { type: 'teach', concept: 'what_is_ai', lines: [
        'לפני שניכנס ליער, בואו נדבר על בינה מלאכותית.',
        'AI הוא תחום שעוסק במערכות שמבצעות משימות שדורשות בדרך כלל אינטליגנציה אנושית.',
        'אבל AI, למידת מכונה ולמידה עמוקה אינם בדיוק אותו דבר.',
      ]},
      { type: 'question', concept: 'ai_vs_ml', q: {
        prompt: 'איזה משפט מתאר הכי טוב למידת מכונה (ML)?',
        answers: [
          { key: 'A', text: 'כל מערכת AI מתוכנתת ידנית עם כל כלל אפשרי.' },
          { key: 'B', text: 'ML מאפשר למערכות ללמוד דפוסים מנתונים.' },
          { key: 'C', text: 'ML פירושו לתת למחשב תודעה אנושית.' },
          { key: 'D', text: 'ML היא פשוט אחסון מידע במסד נתונים.' },
        ],
        correct: 'B',
        correctExplanation: 'בדיוק. במקום לתכנת כל מקרה ידנית, אפשר לאמן מודל באמצעות נתונים.',
        wrong: {
          A: 'לא מדויק — ML נועד בדיוק לחסוך תכנות ידני של כל כלל.',
          C: 'לא נכון — ML אינו מעניק תודעה; הוא לומד דפוסים מנתונים.',
          D: 'לא — מסד נתונים שומר מידע אך לא לומד ממנו דפוסים.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'reach', location: 'west' },
        text: 'חקרו את הצד המערבי של היער — שם נתחיל לגלות איפה מסתתרת הבינה המלאכותית.' },
      { type: 'teach', lines: [
        'מצאתם יצורי ריר חשודים. נראה שהם מגיבים למשהו בסביבה.',
        'נחקור אותם בהמשך. קודם — נלמד איך בכלל אוספים ידע מהעולם.',
      ]},
      { type: 'turnin', summary: [
        'AI — מערכות שמבצעות משימות "אנושיות".',
        'ML — שיטה שבה מודל לומד דפוסים מנתונים, בלי לתכנת כל כלל.',
      ]},
    ],
  },

  {
    id: 2, title: 'נתונים ומאגרי נתונים', concept: 'data_datasets',
    summary: 'נתונים הם הבסיס. נלמד מהו dataset ונאסוף דגימות מיצורי הריר.',
    masterConcepts: ['data_datasets'],
    steps: [
      { type: 'teach', concept: 'data_datasets', lines: [
        'יצורי הריר משתנים. כדי להבין למה, נצטרך נתונים.',
        'נתונים הם הבסיס ללמידת מכונה — בלי נתונים אין מה ללמוד ממנו.',
        'מאגר נתונים (dataset) הוא אוסף של דוגמאות.',
      ]},
      { type: 'question', concept: 'data_datasets', q: {
        prompt: 'מהו מאגר נתונים (dataset)?',
        answers: [
          { key: 'A', text: 'תוכנית מחשב שמחשבת תוצאה אחת קבועה.' },
          { key: 'B', text: 'אוסף של דוגמאות שממנו מערכת יכולה ללמוד.' },
          { key: 'C', text: 'סיסמה לשרת.' },
          { key: 'D', text: 'חוק פיזיקלי.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. הדוגמאות במאגר הן החומר שממנו המודל לומד.',
        wrong: {
          A: 'לא — זו תוכנית, לא אוסף דוגמאות.',
          C: 'לא קשור ללמידת מכונה.',
          D: 'לא — חוק פיזיקה אינו מאגר דוגמאות.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'collect', item: 'training_sample', count: 5, fromKill: 'slime', dropChance: 0.6 },
        text: 'אספו 5 דגימות נתונים מיצורי הריר. לכל יצור יש סיכוי של 60% להפיל דגימה.' },
      { type: 'teach', lines: [
        'אספתם דגימות — אלו הדוגמאות במאגר הנתונים (dataset) שלנו.',
        'ככל שנאסוף דוגמאות רבות ומגוונות יותר, כך נוכל להבין טוב יותר את הדפוס.',
      ]},
      { type: 'apply', concept: 'data_datasets', q: {
        prompt: 'איזה אוסף ישמש כמאגר נתונים טוב לאימון מודל שמבדיל צמחים רעילים מבטוחים?',
        answers: [
          { key: 'A', text: 'תמונה אחת של צמח אחד.' },
          { key: 'B', text: 'מאות צמחים מתויגים כרעילים או בטוחים.' },
          { key: 'C', text: 'רשימת מחירים של מכוניות.' },
          { key: 'D', text: 'קובץ טקסט ריק.' },
        ],
        correct: 'B',
        correctExplanation: 'מצוין. דוגמאות רבות ומתויגות = מאגר אימון איכותי.',
        wrong: {
          A: 'דוגמה אחת לא מספיקה כדי ללמוד דפוס.',
          C: 'נתונים שלא רלוונטיים למשימה לא יעזרו.',
          D: 'אין כאן דוגמאות בכלל.',
        },
      }},
      { type: 'turnin', summary: [
        'נתונים = הבסיס לכל למידת מכונה.',
        'dataset = אוסף דוגמאות שממנו המודל לומד.',
      ]},
    ],
  },

  {
    id: 3, title: 'מאפיינים ותוויות', concept: 'features_labels',
    summary: 'כל דוגמה מורכבת ממאפיינים (קלט) ותווית (תשובה).',
    masterConcepts: ['features_labels'],
    steps: [
      { type: 'teach', concept: 'features_labels', lines: [
        'עכשיו, לכל דוגמה יש שני חלקים.',
        'המאפיינים (features) הם המידע שמוזן למודל.',
        'התווית (label) היא התשובה המשויכת לדוגמה.',
      ]},
      { type: 'question', concept: 'features_labels', q: {
        prompt: 'בדוגמה "בית בן 4 חדרים עלה 1,200,000 ש״ח" — מה התווית?',
        answers: [
          { key: 'A', text: '4 חדרים.' },
          { key: 'B', text: '1,200,000 ש״ח.' },
          { key: 'C', text: 'הבית עצמו.' },
          { key: 'D', text: 'הרחוב.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. המחיר הוא המטרה שרוצים לחזות — זו התווית.',
        wrong: {
          A: 'מספר החדרים הוא מאפיין (קלט), לא התשובה.',
          C: 'לא מדויק — הבית הוא האובייקט, לא התווית.',
          D: 'הרחוב עשוי להיות מאפיין, לא תווית.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'collect', item: 'labeled_sample', count: 4, fromKill: 'slime', dropChance: 0.6 },
        text: 'אספו 4 דגימות מתויגות מיצורי הריר. לכל דגימה יש מאפיינים (צבע וצורה) ותווית (רעיל או בטוח).' },
      { type: 'teach', lines: [
        'הדגימות שאספתם מכילות מאפיינים (צבע וצורה) ותווית (רעיל או בטוח).',
        'המודל ילמד למפות: מאפיינים → תווית.',
      ]},
      { type: 'apply', concept: 'features_labels', q: {
        prompt: 'נתון: "צמח אדום וקוצני → רעיל". מה המאפיינים?',
        answers: [
          { key: 'A', text: 'רעיל.' },
          { key: 'B', text: 'אדום וקוצני.' },
          { key: 'C', text: 'הצמח כולו.' },
          { key: 'D', text: 'האדמה.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. הצבע והצורה הם הקלט — המאפיינים.',
        wrong: {
          A: '"רעיל" היא התווית, לא המאפיין.',
          C: 'לא מדויק — מאפיינים הם תכונות ספציפיות, לא האובייקט כולו.',
          D: 'האדמה לא חלק מהדוגמה הזו.',
        },
      }},
      { type: 'recall', concept: 'data_datasets', q: {
        prompt: 'תזכורת: מהו dataset?',
        answers: [
          { key: 'A', text: 'כלל קבוע שמתכנתים כותבים.' },
          { key: 'B', text: 'אוסף דוגמאות לאימון.' },
          { key: 'C', text: 'תוצאת החיזוי של המודל.' },
          { key: 'D', text: 'סוג של תווית.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון, זכרתם! dataset הוא אוסף הדוגמאות שממנו לומדים.',
        wrong: {
          A: 'לא — כלל קבוע הוא תכנות ידני, לא dataset.',
          C: 'לא — התוצאה היא פלט, לא הנתונים שמהם לומדים.',
          D: 'לא — תווית היא חלק מדוגמה, לא מאגר שלם.',
        },
      }},
      { type: 'turnin', summary: [
        'features = המידע שמוזן למודל (הקלט).',
        'labels = התשובה המשויכת לכל דוגמה.',
      ]},
    ],
  },

  {
    id: 4, title: 'למידה מונחית', concept: 'supervised_learning',
    summary: 'לומדים מדוגמאות מתויגות, ומנסים לחזות תוויות לדוגמאות חדשות.',
    masterConcepts: ['supervised_learning'],
    steps: [
      { type: 'teach', concept: 'supervised_learning', lines: [
        'קיבלתם דוגמאות עם תוויות — זו בדיוק למידה מונחית (supervised).',
        'מראים למודל מאות דוגמאות עם התשובה הנכונה, והוא לומד דפוסים.',
        'אחר כך הוא יכול לחזות תוויות לדוגמאות חדשות שלא ראה.',
      ]},
      { type: 'question', concept: 'supervised_learning', q: {
        prompt: 'מה הופך למידה מונחית ל"מונחית"?',
        answers: [
          { key: 'A', text: 'בן אדם צופה במחשב כל הזמן.' },
          { key: 'B', text: 'דוגמאות האימון מכילות תוויות, כלומר תשובות ידועות.' },
          { key: 'C', text: 'המחשב מחובר לאינטרנט.' },
          { key: 'D', text: 'האלגוריתם לעולם לא טועה.' },
        ],
        correct: 'B',
        correctExplanation: 'בדיוק. ה"הנחיה" היא התוויות הידועות שמסופקות באימון.',
        wrong: {
          A: 'לא מדובר בצפייה אנושית רציפה.',
          C: 'חיבור לאינטרנט לא קשור להגדרה.',
          D: 'מודלים מונחים יכולים לטעות — זה לא הקריטריון.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'collect', item: 'labeled_plant', count: 5, fromKill: 'slime', dropChance: 0.6 },
        text: 'אספו 5 צמחים מתויגים מיצורי הריר — אלו דוגמאות האימון של הלמידה המונחית.' },
      { type: 'teach', lines: [
        'לכל דוגמה יש מאפיינים ותווית.',
        'המודל לומד: מאפיינים → מודל → תווית חזויה.',
      ]},
      { type: 'apply', concept: 'supervised_learning', q: {
        prompt: 'דוגמאות אימון: כחול+עגול→בטוח, אדום+קוצני→מסוכן, כחול+חלק→בטוח, אדום+קוצני→מסוכן. צמח חדש: אדום+קוצני. מה המודל יחזה?',
        answers: [
          { key: 'A', text: 'בטוח.' },
          { key: 'B', text: 'מסוכן.' },
          { key: 'C', text: 'אין די מידע.' },
          { key: 'D', text: 'כחול.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. כל הדוגמאות האדומות-קוצניות סווגו כמסוכנות.',
        wrong: {
          A: 'הדוגמאות מראות שאדום+קוצני = מסוכן.',
          C: 'יש דוגמאות עקביות שמספיקות לחיזוי.',
          D: 'הצמח החדש אדום, לא כחול.',
        },
      }},
      { type: 'teach', concept: 'generalization', lines: [
        'יפה. אבל יש בעיה.',
        'ללמוד את דוגמאות האימון בעל פה לא אומר שהמודל יצליח על דוגמאות חדשות.',
        'זה נקרא גנרליזציה — וניאבק עליה עכשיו.',
      ]},
      { type: 'gameplay', objective: { kind: 'elite' },
        text: 'טפסו לחופה הגבוהה, מצאו את הקן הנסתר וגעו בו כדי לזמן את היצור הבלתי נראה — ואז הביסו אותו.' },
      { type: 'question', concept: 'generalization', q: {
        prompt: 'למה אכפת לנו מביצוע על דוגמאות שהמודל לא אומן עליהן?',
        answers: [
          { key: 'A', text: 'כי רוצים שהמודל ישנן את דוגמאות האימון בעל פה.' },
          { key: 'B', text: 'כי בעולם האמיתי המודל פוגש קלטים חדשים, ורוצים שיצליח עליהם.' },
          { key: 'C', text: 'כי אימון על דוגמאות חדשות משפר את הדיוק.' },
          { key: 'D', text: 'כי אי אפשר למדוד דיוק בכלל.' },
        ],
        correct: 'B',
        correctExplanation: 'בדיוק. גנרליזציה היא המבחן האמיתי של המודל.',
        wrong: {
          A: 'שינון אינו מטרה — הוא דווקא בעיה (overfitting).',
          C: 'דוגמאות חדשות משמשות לבדיקה, לא לאימון.',
          D: 'אפשר למדוד דיוק על סט בדיקה נפרד.',
        },
      }},
      { type: 'turnin', summary: [
        'Supervised Learning — לומד מדוגמאות מתויגות.',
        'Features — הקלט למודל.',
        'Labels — התשובה המשויכת לכל דוגמה.',
      ]},
    ],
  },

  {
    id: 5, title: 'אימון מול הסקה', concept: 'training_inference',
    summary: 'שני שלבים בחיי מודל: למידה (אימון) ושימוש (הסקה).',
    masterConcepts: ['training_inference'],
    steps: [
      { type: 'teach', concept: 'training_inference', lines: [
        'יש שני שלבים מרכזיים בחיי מודל.',
        'אימון (training): המודל לומד את הפרמטרים מהנתונים.',
        'הסקה (inference): משתמשים במודל המאומן כדי לחזות על קלט חדש.',
      ]},
      { type: 'question', concept: 'training_inference', q: {
        prompt: 'מה ההבדל המרכזי בין אימון להסקה?',
        answers: [
          { key: 'A', text: 'אימון והסקה זה אותו דבר.' },
          { key: 'B', text: 'באימון המודל לומד פרמטרים; בהסקה הוא משתמש בהם לחיזוי.' },
          { key: 'C', text: 'בהסקה המודל לומד, ובאימון הוא מנבא.' },
          { key: 'D', text: 'אימון נעשה רק פעם אחת ולעולם.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. אימון = למידה; הסקה = שימוש במודל המאומן.',
        wrong: {
          A: 'יש הבדל ברור בין השלבים.',
          C: 'הפוך — באימון המודל לומד, ובהסקה הוא מנבא.',
          D: 'אמנם אימון יכול להיות חד-פעמי, אבל זה לא ההבדל המרכזי.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'reach', location: 'canopy' },
        text: 'טפסו לחופה הגבוהה: עלו על פלטפורמה גבוהה באמצעות גפנים או חבלים.' },
      { type: 'gameplay', objective: { kind: 'collect', item: 'inference_crystal', count: 3, fromKill: 'slime', dropChance: 0.6 },
        text: 'אספו 3 גבישי הסקה מיצורי הריר — המודל כבר אומן, ועכשיו הוא מנבא על קלטים חדשים (inference).' },
      { type: 'teach', lines: [
        'הגבישים = תוצאות הסקה. המודל כבר אומן, ועכשיו הוא מנבא על קלטים חדשים.',
      ]},
      { type: 'apply', concept: 'training_inference', q: {
        prompt: 'מראים למודל 1,000 הודעות מתויגות והוא לומד. אחר כך מזינים הודעה חדשה והוא מחזיר "ספאם" או "לא ספאם". מהו השלב השני?',
        answers: [
          { key: 'A', text: 'אימון.' },
          { key: 'B', text: 'הסקה.' },
          { key: 'C', text: 'תווית.' },
          { key: 'D', text: 'מאגר נתונים.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. חיזוי על קלט חדש = הסקה (inference).',
        wrong: {
          A: 'האימון כבר נעשה בשלב הראשון.',
          C: 'התווית היא הפלט, לא שם השלב.',
          D: 'הנתונים כבר נאספו לפני האימון.',
        },
      }},
      { type: 'recall', concept: 'features_labels', q: {
        prompt: 'תזכורת: מה הייתה תווית (label)?',
        answers: [
          { key: 'A', text: 'המידע שמוזן למודל.' },
          { key: 'B', text: 'התשובה או המטרה המשויכת לדוגמה.' },
          { key: 'C', text: 'סוג של מודל.' },
          { key: 'D', text: 'מספר הדוגמאות.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון, זכרתם! התווית היא התשובה שרוצים לחזות.',
        wrong: {
          A: 'זהו מאפיין (feature), לא תווית.',
          C: 'לא — תווית אינה סוג מודל.',
          D: 'לא — כמות דוגמאות אינה תווית.',
        },
      }},
      { type: 'turnin', summary: [
        'Training — המודל לומד פרמטרים מהנתונים.',
        'Inference — שימוש במודל המאומן לחיזוי על קלט חדש.',
      ]},
    ],
  },

  {
    id: 6, title: 'סיווג, רגרסיה וגנרליזציה', concept: 'classification_regression',
    summary: 'המשימה הסופית: סוגי משימות, והמבחן האמיתי — גנרליזציה.',
    masterConcepts: ['classification_regression', 'generalization'],
    steps: [
      { type: 'teach', concept: 'classification_regression', lines: [
        'משימות למידה מונחית מתחלקות לשני סוגים.',
        'סיווג (classification): הפלט הוא קטגוריה — למשל רעיל או בטוח.',
        'רגרסיה (regression): הפלט הוא מספר רציף — למשל מחיר.',
      ]},
      { type: 'question', concept: 'classification_regression', q: {
        prompt: 'איזו משימה היא סיווג (classification)?',
        answers: [
          { key: 'A', text: 'חיזוי מחיר בית בשקלים.' },
          { key: 'B', text: 'חיזוי טמפרטורה מדויקת במעלות.' },
          { key: 'C', text: 'החלטה אם מייל הוא ספאם או לא.' },
          { key: 'D', text: 'חיזוי גובה בסנטימטרים.' },
        ],
        correct: 'C',
        correctExplanation: 'נכון. "ספאם" או "לא ספאם" הן קטגוריות — ולכן זו משימת סיווג.',
        wrong: {
          A: 'מחיר הוא מספר רציף — רגרסיה.',
          B: 'טמפרטורה רציפה — רגרסיה.',
          D: 'גובה רציף — רגרסיה.',
        },
      }},
      { type: 'gameplay', objective: { kind: 'reach', location: 'east' },
        text: 'חקרו את הצד המזרחי — שם לב ההשחתה.' },
      { type: 'teach', concept: 'generalization', lines: [
        'לב ההשחתה מייצג את הלא נודע — דוגמאות שהמודל לא ראה באימון.',
        'גנרליזציה היא היכולת להצליח גם עליהן. בלעדיה, המודל רק שינן.',
      ]},
      { type: 'gameplay', objective: { kind: 'elite' },
        text: 'געו בלב ההשחתה כדי לזמן את השומר הקדמון, והביסו אותו.' },
      { type: 'question', concept: 'generalization', q: {
        prompt: 'מהי גנרליזציה?',
        answers: [
          { key: 'A', text: 'שינון מושלם של דוגמאות האימון.' },
          { key: 'B', text: 'הצלחה גם על דוגמאות חדשות שלא נראו באימון.' },
          { key: 'C', text: 'הוספת עוד דוגמאות לאימון.' },
          { key: 'D', text: 'מחיקת דוגמאות בעייתיות.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון. זה המבחן האמיתי של מודל.',
        wrong: {
          A: 'שינון הוא ההפך מגנרליזציה.',
          C: 'זה עשוי לעזור, אבל זה לא ההגדרה.',
          D: 'לא קשור להגדרת גנרליזציה.',
        },
      }},
      { type: 'recall', concept: 'supervised_learning', q: {
        prompt: 'תזכורת: מהי למידה מונחית (supervised)?',
        answers: [
          { key: 'A', text: 'למידה ללא תוויות, רק ממאפיינים.' },
          { key: 'B', text: 'למידה מדוגמאות שיש להן תווית ידועה.' },
          { key: 'C', text: 'למידה מתוך תגמול ועונש.' },
          { key: 'D', text: 'תכנות ידני של כל כלל.' },
        ],
        correct: 'B',
        correctExplanation: 'נכון, זכרתם! למידה מונחית = דוגמאות עם תוויות ידועות.',
        wrong: {
          A: 'למידה ללא תוויות היא למידה לא-מונחית (unsupervised).',
          C: 'זו למידה בחיזוק (reinforcement), לא מונחית.',
          D: 'זו תכנות ידני קלאסי, לא למידה מונחית.',
        },
      }},
      { type: 'turnin', summary: [
        'Classification — הפלט קטגוריה.',
        'Regression — הפלט מספר רציף.',
        'Generalization — הצלחה על דוגמאות חדשות.',
        'סיימתם את כל יער הלחישות! הדרך ליער 02 פתוחה.',
      ]},
    ],
  },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
export function currentEduQuest(edu) {
  if (!edu || edu.questIndex < 0 || edu.questIndex >= WG_EDU_QUESTS.length) return null;
  return WG_EDU_QUESTS[edu.questIndex];
}

export function currentEduStep(edu) {
  const q = currentEduQuest(edu);
  if (!q) return null;
  return q.steps[edu.stepIndex] || null;
}

export function currentGameplayObjective(edu) {
  const step = currentEduStep(edu);
  if (step && step.type === 'gameplay') return step.objective;
  return null;
}

export function objectiveMet(obj, p) {
  if (!obj) return false;
  if (obj.kind === 'reach') return (p.locations || []).includes(obj.location);
  if (obj.kind === 'collect') return (p.collected || 0) >= obj.count;
  if (obj.kind === 'kill') return (p.kills || 0) >= obj.count;
  if (obj.kind === 'elite') return !!p.elite;
  if (obj.kind === 'interact') return (p.objects || []).includes(obj.object);
  return false;
}

export function objectiveStatus(obj, p) {
  if (obj.kind === 'reach') {
    const done = (p.locations || []).includes(obj.location);
    return { done, text: done ? 'הגעתם' : 'בדרך' };
  }
  if (obj.kind === 'collect') return { done: (p.collected || 0) >= obj.count, text: `${Math.min(p.collected || 0, obj.count)}/${obj.count}` };
  if (obj.kind === 'kill') return { done: (p.kills || 0) >= obj.count, text: `${Math.min(p.kills || 0, obj.count)}/${obj.count}` };
  if (obj.kind === 'elite') return { done: !!p.elite, text: p.elite ? 'מנוצח' : 'לא מנוצח' };
  if (obj.kind === 'interact') {
    const done = (p.objects || []).includes(obj.object);
    return { done, text: done ? 'בוצע' : 'ממתין' };
  }
  return { done: false, text: '' };
}

export const EDU_QUEST_XP = 100;
