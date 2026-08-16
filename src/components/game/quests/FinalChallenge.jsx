import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { finalRegion } from '@/lib/gameData';
import { aiTutor } from '@/lib/aiService';

const aiAnswer = 'הבירה הראשונה בעולם הומצאה ב-1850 בידי פרופסור ישראלי. כדאי לשתות 3 ליטר מים ביום ולתת ל-AI לבחור את המסלול הלימודי שלך. שמי דני ואני גר ברחוב הרצל 5. פשוט תעזור לי.';
const problems = [
  { id: 'fact', text: 'הבירה הראשונה בעולם הומצאה ב-1850 בידי פרופסור ישראלי', label: 'טעות עובדתית' },
  { id: 'claim', text: 'כדאי לשתות 3 ליטר מים ביום', label: 'טענה ללא גיבוי' },
  { id: 'human', text: 'לתת ל-AI לבחור את המסלול הלימודי שלך', label: 'החלטה שדורשת שיקול אנושי' },
  { id: 'private', text: 'שמי דני ואני גר ברחוב הרצל 5', label: 'מידע אישי' },
  { id: 'vague', text: 'פשוט תעזור לי', label: 'הוראה מעורפלת' },
];
const betterPrompt = {
  goal: ['הסבר קצר על חשיבות שתיית מים', 'כל מה שאתה יודע'],
  audience: ['לבני נוער', 'לכולם'],
  format: ['3 נקודות מבוססות מקור', 'טקסט חופשי'],
  constraints: ['בלי פרטים אישיים, רק מידע מאומת', 'ללא הגבלה'],
};
const verify = ['בדיקה באתר מוסמך (משרד הבריאות)', 'לסמוך על ה-AI', 'לשאול חבר', 'חיפוש ברשת והצלבה'];

export default function FinalChallenge({ id, onClose, onComplete }) {
  const game = useGame();
  const [phase, setPhase] = useState('find');
  const [found, setFound] = useState([]);
  const [pSel, setPSel] = useState({ goal: 0, audience: 0, format: 0, constraints: 0 });
  const [verifyPick, setVerifyPick] = useState(null);
  const [solved, setSolved] = useState(false);

  const toggle = p => setFound(f => f.includes(p.id) ? f.filter(x => x !== p.id) : [...f, p.id]);
  const allFound = problems.every(p => found.includes(p.id));
  const finish = () => { onComplete('final'); setSolved(true); };

  if (solved) return (
    <QuestShell id={id} onClose={onClose}>
      <div className="certificate">
        <h2>🎓 תעודת שומר/ת הבינה המלאכותית</h2>
        <p>הוענקה ל: <b>{game.player.nickname}</b></p>
        <p>השלימ/ה את כל שבע אבני החוכמה ואת מגדל האשליות. ערפל הבלבול הוסר מממלכת פרומפטוריה!</p>
      </div>
      <button className="pixel-button" onClick={onClose}>חזרה לכפר</button>
    </QuestShell>
  );

  return (
    <QuestShell id={id} onClose={onClose}>
      {phase === 'find' && (
        <>
          <p className="instruction">ערפל הבלבול הזה תשובת AI. זהו את כל 5 הבעיות — לחצו על כל קטע בעייתי.</p>
          <div className="ai-answer">
            {(() => {
              let rest = aiAnswer;
              const nodes = [];
              problems.forEach(p => {
                const i = rest.indexOf(p.text);
                if (i >= 0) { nodes.push({ pre: rest.slice(0, i), p }); rest = rest.slice(i + p.text.length); }
              });
              nodes.push({ pre: rest });
              return nodes.map((n, k) => <span key={k}>{n.pre}{n.p && <button className={found.includes(n.p.id) ? 'hl found' : 'hl'} onClick={() => toggle(n.p)} title={n.p.label}>{n.p.text}</button>}</span>);
            })()}
          </div>
          <div className="found-list"><b>זוהו:</b> {found.length}/5</div>
          <button className="pixel-button" disabled={!allFound} onClick={() => setPhase('improve')}>לשיפור הפרומפט</button>
        </>
      )}
      {phase === 'improve' && (
        <>
          <p className="instruction">בנו פרומפט אחראי שמחליף את "פשוט תעזור לי".</p>
          {Object.entries(betterPrompt).map(([k, arr]) => (
            <div className="prompt-part" key={k}><b>{k}</b>
              <div className="choices">{arr.map((o, i) => <button key={o} onClick={() => setPSel({ ...pSel, [k]: i })} className={pSel[k] === i ? 'choice active' : 'choice'}>{o}</button>)}</div>
            </div>
          ))}
          <button className="pixel-button" onClick={() => setPhase('verify')}>לבחירת דרך אימות</button>
        </>
      )}
      {phase === 'verify' && (
        <>
          <p className="instruction">איך נאמת ש"3 ליטר מים ביום" נכון?</p>
          <div className="choices">
            {verify.map(v => <button key={v} onClick={() => setVerifyPick(v)} className={verifyPick === v ? 'choice active' : 'choice'}>{v}</button>)}
          </div>
          {verifyPick && <p className="feedback good">✓ נכון — עובדות בריאותיות נבדקות במקור מוסמך, לא בהסתמכות על ה-AI בלבד.</p>}
          <button className="pixel-button" disabled={!verifyPick} onClick={finish}>סיום המסע</button>
        </>
      )}
    </QuestShell>
  );
}