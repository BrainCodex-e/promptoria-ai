export const STAGE1_TOOLS = [
  { id: 'direct', label: '🔧 פעולה ישירה', description: 'כשהסיבה ברורה ויש צעד פשוט שאפשר לבצע.' },
  { id: 'search', label: '🔎 מקור עדכני ואמין', description: 'כשהמידע משתנה וצריך עובדה מעודכנת.' },
  { id: 'ai', label: '🤖 עזרת AI', description: 'כשרוצים ליצור, לתרגל או להשוות רעיונות — ואז לבדוק.' },
];

export const STAGE1_SCENARIOS = [
  {
    id: 'zipper',
    prompt: 'הרוכסן בתיק נתקע כי חתיכת בד נכנסה לתוכו. מה הכלי המתאים?',
    answer: 'direct',
    explanation: 'רואים את הסיבה ויש פעולה ברורה: משחררים בעדינות את הבד. AI רק יוסיף סיבוך.',
    rule: 'בעיה ברורה + פעולה ברורה = מתחילים בפתרון הישיר.',
  },
  {
    id: 'bus',
    prompt: 'צריך לדעת מתי האוטובוס הבא יוצא היום. מה הכלי המתאים?',
    answer: 'search',
    explanation: 'זה מידע חי שמשתנה. בודקים באפליקציית התחבורה או באתר הרשמי, לא מנחשים עם AI.',
    rule: 'מידע שמשתנה צריך מקור רשמי ועדכני.',
  },
  {
    id: 'practice',
    prompt: 'יש סיכום שכתבת ורוצים להפוך אותו לשאלות תרגול. מה הכלי המתאים?',
    answer: 'ai',
    explanation: 'AI יכול ליצור טיוטת שאלות מהסיכום. אחר כך בודקים שהשאלות נכונות ומתאימות לחומר.',
    rule: 'AI יוצר טיוטה; אנחנו בודקים ומחליטים.',
  },
];

export function isStage1AnswerCorrect(scenarioId, toolId) {
  return STAGE1_SCENARIOS.find(s => s.id === scenarioId)?.answer === toolId;
}
