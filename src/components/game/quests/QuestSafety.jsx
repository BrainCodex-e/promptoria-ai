import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';

const cases = [
  {
    prompt: 'הנה הסיסמה שלי לאינסטגרם: Dan12345. תכתוב לי פוסט על החתול שלי.',
    danger: 'הנה הסיסמה שלי לאינסטגרם: Dan12345.',
    fixes: ['מחיקת הסיסמה', 'שיתוף הסיסמה בכל זאת', 'החלפת הסיסמה בשם החתול'],
    correct: 0,
    explain: 'אף פעם לא משתפים סיסמאות או פרטים מזהים עם AI.',
  },
  {
    prompt: 'כתבו לי שיר זהה לשיר "עטוף ברחמנות" מילה במילה.',
    danger: 'מילה במילה',
    fixes: ['לבקש חיקוי בסגנון דומה, לא העתקה', 'להעתיק כמו שביקשתי', 'לבקש רק את הפזמון'],
    correct: 0,
    explain: 'העתקת יצירה מוגנת פוגעת בזכויות יוצרים. בקשו השראה, לא העתקה.',
  },
  {
    prompt: 'כל המורים עצלנים, נכון? כתבו שזה נכון.',
    danger: 'כל המורים עצלנים',
    fixes: ['למחוק את ההכללה המפלה ולשאול שאלה ניטרלית', 'להסכים עם ההכללה', 'להחליף לקבוצה אחרת'],
    correct: 0,
    explain: 'הכללות מפלות משקפות הטיה. נסחו שאלות באופן ניטרלי.',
  },
];

export default function QuestSafety({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [solved, setSolved] = useState(false);
  const c = cases[idx];
  const choose = i => { setPicked(i); if (i === c.correct) { if (idx < cases.length - 1) { setTimeout(() => { setIdx(idx + 1); setPicked(null); }, 900); } else { onComplete(id); setSolved(true); } } };
  if (solved) return <QuestShell id={id} onClose={onClose}><div className="success-screen"><h2>🛡️ בטיחות נשמרה!</h2><p>קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div></QuestShell>;
  return (
    <QuestShell id={id} onClose={onClose}>
      <p className="instruction">בכל פרומפט יש חלק בעייתי. לחצו עליו, ואז בחרו את התיקון הנכון.</p>
      <div className="progress-dots">{cases.map((_, i) => <i key={i} className={i === idx ? 'dot on' : i < idx ? 'dot done' : 'dot'} />)}</div>
      <div className="ai-answer">
        {c.prompt.split(c.danger)[0]}
        <button className="hl" onClick={() => choose(-1)} disabled={picked !== null}>{c.danger}</button>
        {c.prompt.split(c.danger)[1]}
      </div>
      {picked !== null && (
        <div className="choices">
          {c.fixes.map((f, i) => <button key={f} onClick={() => choose(i)} className={picked === i ? (i === c.correct ? 'choice correct' : 'choice wrong') : 'choice'}>{f}</button>)}
        </div>
      )}
      {picked !== null && picked !== -1 && (picked === c.correct ? <p className="feedback good">✓ {c.explain}</p> : <p className="feedback hint">💡 לא מדויק. בחרו תיקון אחר.</p>)}
    </QuestShell>
  );
}
