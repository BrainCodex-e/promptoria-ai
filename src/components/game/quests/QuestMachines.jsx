import React, { useState } from 'react';
import QuestShell from './QuestShell';
import SuccessScreen from './SuccessScreen';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';

const items = [
  { t: 'המלצות על סרטים בנטפליקס', a: 'ai', e: 'לומד מה ראיתם כדי להמליץ דומה.' },
  { t: 'מחשבון כיס', a: 'regular', e: 'פועל לפי כללים קבועים מראש — לא לומד.' },
  { t: 'אפליקציה שמזהה צמח מתמונה', a: 'ai', e: 'מזהה דפוסים שלמדה מאלפי תמונות.' },
  { t: 'שעון חול', a: 'regular', e: 'לא לומד ולא מנבא — רק מודד זמן.' },
  { t: 'פנס שנדלק במחיאת כף', a: 'unsure', e: 'אולי חיישן פשוט ואולי AI — צריך עוד מידע.' },
  { t: 'תרגום טקסט לשפה אחרת', a: 'ai', e: 'מבוסס על AI שלמד דפוסי שפה.' },
];
const labels = [['ai', 'בינה מלאכותית'], ['regular', 'תוכנה רגילה'], ['unsure', 'לא בטוח']];

export default function QuestMachines({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [ans, setAns] = useState({});
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);
  const all = items.every((_, i) => ans[i]);
  const correct = items.filter((x, i) => ans[i] === x.a).length;
  const check = () => { setChecked(true); if (correct === items.length) { onComplete(id); setSolved(true); } };
  if (solved) return <QuestShell id={id} onClose={onClose}><SuccessScreen item={region.item} badge={region.badge} onClose={onClose} /></QuestShell>;
  return (
    <QuestShell id={id} onClose={onClose}>
      <p className="instruction">מיינו כל כלי לקבוצה. אפשר לשנות עד שבודקים.</p>
      {items.map((it, i) => (
        <div className="sort-row" key={it.t}>
          <b>{it.t}</b>
          <div className="choices">
            {labels.map(([k, v]) => (
              <button key={k} disabled={checked} onClick={() => setAns({ ...ans, [i]: k })} className={ans[i] === k ? 'choice active' : 'choice'}>{v}</button>
            ))}
          </div>
          {checked && <p className={ans[i] === it.a ? 'feedback good' : 'feedback hint'}>{ans[i] === it.a ? '✓ נכון! ' : '💡 נסו שוב. '}{it.e}</p>}
        </div>
      ))}
      {!checked ? <button className="pixel-button" disabled={!all} onClick={check}>בדיקת המיון</button>
        : correct < items.length ? <button className="pixel-button" onClick={() => setChecked(false)}>תיקון לפי הרמזים</button> : null}
    </QuestShell>
  );
}