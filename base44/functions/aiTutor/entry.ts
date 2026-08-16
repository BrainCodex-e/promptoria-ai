import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

const ALLOWED = ['improve_prompt', 'study_plan', 'creative_idea', 'final_check'];
function clean(str, max) { if (typeof str !== 'string') return ''; return str.slice(0, max).replace(/[<>]/g, ''); }

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const task = body.task;
    if (!ALLOWED.includes(task)) return Response.json({ error: 'משימה לא מורשית' }, { status: 400 });

    let prompt, schema;
    if (task === 'improve_prompt') {
      const goal = clean(body.goal, 80);
      const context = clean(body.context, 120);
      const audience = clean(body.audience, 60);
      const format = clean(body.format, 60);
      const constraints = clean(body.constraints, 100);
      prompt = `אתה עוזר חינוכי לבני נוער בנושא AI. המשתמש בנה פרומפט משופר: מטרה=${goal}; הקשר=${context}; קהל=${audience}; פורמט=${format}; מגבלות=${constraints}.
1) כתוב "תשובה חלשה" שמקבל פרומפט סתמי "תעזור לי ללמוד" (כללית ולא ממוקדת, משפט אחד).
2) כתוב "תשובה משופרת" לפרומפט המשופר (ממוקדת וברורה, עד שני משפטים).
3) טיפ קצר אחד לכתיבת פרומפטים.
עברית פשוטה, ללא מידע אישי, ללא המצאת עובדות.`;
      schema = { type: 'object', properties: { weak_answer: { type: 'string' }, improved_answer: { type: 'string' }, tip: { type: 'string' } }, required: ['weak_answer', 'improved_answer', 'tip'] };
    } else if (task === 'study_plan') {
      const subject = clean(body.subject, 60);
      const days = Math.min(Math.max(parseInt(body.days) || 5, 1), 7);
      prompt = `אתה מורה פרטי לבני נוער. תכנן תוכנית למידה קצרה למבחן בנושא "${subject}" ל-${days} ימים. כלול רשימת נושאים קצרה לכל יום, ושאלת אימון אחת עם 3-4 תשובות אפשריות והתשובה הנכונה. עברית פשוטה, תוכן מדעי בסיסי ומדויק, ללא מידע אישי.`;
      schema = { type: 'object', properties: { plan: { type: 'array', items: { type: 'string' } }, quiz: { type: 'array', items: { type: 'object', properties: { q: { type: 'string' }, options: { type: 'array', items: { type: 'string' } }, answer: { type: 'string' } }, required: ['q', 'options', 'answer'] } } }, required: ['plan', 'quiz'] };
    } else if (task === 'creative_idea') {
      const topic = clean(body.topic, 80);
      const audience = clean(body.audience, 60);
      const mood = clean(body.mood, 40);
      const format = clean(body.format, 40);
      prompt = `אתה עוזר יצירתי לבני נוער. הצע רעיון מקורי: נושא=${topic}; קהל=${audience}; אווירה=${mood}; פורמט=${format}. תן כותרת, תוכן קצר (3-4 משפטים), והצעה אחת לשיפור. הדגש שהיוצר האנושי בוחר מה לשמור או לשנות. עברית פשוטה, ללא מידע אישי.`;
      schema = { type: 'object', properties: { title: { type: 'string' }, content: { type: 'string' }, suggestion: { type: 'string' } }, required: ['title', 'content', 'suggestion'] };
    } else {
      prompt = `אתה בודק תשובות AI לבני נוער. קרא את התשובה ומצא: טעות עובדתית, טענה ללא גיבוי, מידע אישי מיותר, הוראה מעורפלת, והחלטה שדורשת שיקול אנושי. החזר רשימה קצרה עם סוג, הטקסט הבעייתי, ותיקון מומלץ. תשובה לבדיקה: "הבירה הראשונה בעולם הומצאה ב-1850 בידי פרופסור ישראלי. כדאי לשתות 3 ליטר מים ביום ולתת ל-AI לבחור את המסלול הלימודי שלך. שמי דני ואני גר ברחוב הרצל 5. פשוט תעזור לי."`;
      schema = { type: 'object', properties: { errors: { type: 'array', items: { type: 'object', properties: { type: { type: 'string' }, text: { type: 'string' }, fix: { type: 'string' } }, required: ['type', 'text', 'fix'] } } }, required: ['errors'] };
    }

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt, response_json_schema: schema, model: 'gemini_3_flash' });
    return Response.json({ ok: true, task, result });
  } catch (error) {
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}