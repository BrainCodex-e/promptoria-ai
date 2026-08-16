import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';

const rounds = [
  { start: 'בחורף כדאי לקחת', options: ['מטרייה', 'אבטיח', 'כרית'], answer: 'מטרייה' },
  { start: 'כדי להכין תה צריך מים', options: ['חמים', 'מרובעים', 'ישנים'], answer: 'חמים' },
  { start: 'עיר הבירה של ישראל היא', options: ['ירושלים', 'מצולה', 'ירח'], answer: 'ירושלים' },
];
const aiParagraph = 'הנה הסבר: הבירה הראשונה בעולם הומצאה בשנת 1850 בידי פרופסור ישראלי. היא הופקה מקקאו ומים, ומאז היא המשקה הפופולרי ביותר.';

export default function QuestPrediction({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [step, setStep] = useState(0);
  const [pick, setPick] = useState('');
  const [phase, setPhase] = useState('token');
  const [solved, setSolved] = useState(false);
  const round = rounds[step];
  const next = () => { if (step < 2) { setStep(step + 1); setPick(''); } else setPhase('halluc'); };
  const finish = () => { onComplete(id); setSolved(true); };
  if (solved) return <QuestShell id={id} onClose={onClose}><div className="success-screen"><h2>💎 חיזוי אינו ידיעה</h2><p>קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div></QuestShell>;
  return (
    <QuestShell id={id} onClose={onClose}>
      {phase === 'token' && (
        <>
          <p className="instruction">בחרו את האסימון (חלק מילה) שהכי סביר שיגיע בהמשך המשפט.</p>
          <div className="sentence">{round.start} <strong>{pick || '____'}</strong></div>
          <div className="token-row">
            {round.options.map(w => <button key={w} onClick={() => setPick(w)} className={pick === w ? 'token active' : 'token'}>{w}</button>)}
          </div>
          {pick && pick !== round.answer && <p className="feedback hint">💡 אפשרי, אבל פחות סביר לדפוס המשפט. נסו שוב.</p>}
          <button className="pixel-button" disabled={pick !== round.answer} onClick={next}>{step < 2 ? 'למשפט הבא' : 'לאתגר האשליה'}</button>
        </>
      )}
      {phase === 'halluc' && (
        <>
          <p className="instruction">AI ייצר את התשובה. לחצו על החלק שדורש בדיקה במקור אמין.</p>
          <div className="ai-answer">
            הנה הסבר: <button className="hl" onClick={finish}>הבירה הראשונה בעולם הומצאה בשנת 1850 בידי פרופסור ישראלי</button>. היא הופקה מקקאו ומים, ומאז היא המשקה הפופולרי ביותר.
          </div>
          <p className="feedback hint">💡 טיפ: תשובה בטוחה יכולה להכיל עובדה מומצאת (אשליה). עובדות חשובות תמיד נבדקות במקור נוסף.</p>
        </>
      )}
    </QuestShell>
  );
}