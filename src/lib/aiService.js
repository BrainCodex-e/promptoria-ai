import { base44 } from '@/api/base44Client';

const PII = [
  { re: /\b0\d{1,2}-?\d{6,8}\b/, label: 'מספר טלפון' },
  { re: /\b\d{8,9}\b/, label: 'מספר זיהוי אפשרי' },
  { re: /[\w.+-]+@[\w-]+\.[\w.-]+/, label: 'כתובת דוא"ל' },
  { re: /(רחוב|רח'|כתובת|מגורים|מספר תעודת זהות|ת"ז|ת\.ז\.)/, label: 'פרטים אישיים' },
  { re: /(בית ספר|המורה שלי|הכיתה שלי|שם המשפחה שלי)/, label: 'פרטים אישיים' },
];

export function detectPersonalInfo(text) {
  if (!text) return { found: false, reasons: [] };
  const reasons = [];
  for (const p of PII) if (p.re.test(text)) reasons.push(p.label);
  return { found: reasons.length > 0, reasons };
}

const fallbacks = {
  improve_prompt: {
    weak_answer: '"בוא נלמד קצת, נעשה חזרות כלליות על החומר."',
    improved_answer: '"הנה סיכום ממוקד לכיתה ח\' בנושא פוטוסינתזה: שלוש נקודות עיקריות, דוגמה אחת ושאלת תרגול — בלי לכתוב את התשובות במקומכם."',
    tip: 'ככל שהפרומפט מפורט יותר (מטרה, קהל, פורמט, מגבלות), התשובה ממוקדת ושימושית יותר.',
  },
  study_plan: {
    plan: ['יום 1: חזרה על מושגי יסוד', 'יום 2: תרגול שאלות', 'יום 3: סיכום והבהרות', 'יום 4: מבחן דמה', 'יום 5: חזרה סופית ותיקון טעויות'],
    quiz: [{ q: 'מהי פוטוסינתזה?', options: ['ייצור סוכר בצמח מאור ומים', 'נשימת הצמח', 'פליטת חמצן', 'ספיגת מים'], answer: 'ייצור סוכר בצמח מאור ומים' }],
  },
  creative_idea: {
    title: 'הרפתקה ביער הדיגיטלי',
    content: 'גיבור צעיר מגלה יער שבו כל עץ מכיל ידע. בעזרת רוח חברותית הוא לומד לשאול שאלות נכונות ולבדוק עובדות לפני שמאמין.',
    suggestion: 'הוסיפו דמות מנחה שמזכירה: "לא כל תשובה בטוחה היא אמת".',
  },
  final_check: {
    errors: [
      { type: 'טעות עובדתית', text: 'הבירה הומצאה ב-1850', fix: 'לבדוק את התאריך במקור אמין.' },
      { type: 'טענה ללא גיבוי', text: 'כדאי לשתות 3 ליטר מים ביום', fix: 'לאתר המלצה רשמית של גורם מוסמך.' },
      { type: 'מידע אישי מיותר', text: 'שמי דני ואני גר ברחוב הרצל 5', fix: 'למחוק פרטים אישיים מהפרומפט.' },
      { type: 'הוראה מעורפלת', text: 'פשוט תעזור לי', fix: 'לכתוב מטרה, קהל ופורמט ברורים.' },
      { type: 'החלטה שדורשת שיקול אנושי', text: 'לתת ל־AI לבחור את המסלול הלימודי', fix: 'החלטה כזו דורשת שיקול אנושי, ולא הסכמה עיוורת.' },
    ],
  },
};

export async function aiTutor(task, payload = {}) {
  try {
    const res = await base44.functions.invoke('aiTutor', { task, ...payload });
    if (res && res.data && res.data.ok) return res.data.result;
    return fallbacks[task];
  } catch {
    return fallbacks[task];
  }
}
