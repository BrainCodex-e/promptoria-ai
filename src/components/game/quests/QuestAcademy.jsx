import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';
import { aiTutor } from '@/lib/aiService';

const subjects = ['פוטוסינתזה', 'מערכת השריר', 'תקופת החלוקה', 'שברים פשוטים'];

export default function QuestAcademy({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [phase, setPhase] = useState('choose');
  const [subject, setSubject] = useState(subjects[0]);
  const [days, setDays] = useState(5);
  const [plan, setPlan] = useState(null);
  const [quizAns, setQuizAns] = useState({});
  const [loading, setLoading] = useState(false);
  const [solved, setSolved] = useState(false);

  const makePlan = async () => {
    setLoading(true);
    const r = await aiTutor('study_plan', { subject, days });
    setPlan(r); setLoading(false); setPhase('plan');
  };
  const finish = () => { onComplete(id); setSolved(true); };

  if (solved) return <QuestShell id={id} onClose={onClose}><div className="success-screen"><h2>📚 למידה אחראית!</h2><p>קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div></QuestShell>;

  return (
    <QuestShell id={id} onClose={onClose}>
      {phase === 'choose' && (
        <>
          <p className="instruction">תלמיד/ה צריכה להתכונן למבחן במדעים. מה נכון לבקש מה-AI?</p>
          <button className="big-choice bad" onClick={() => setPhase('wrong')}>❌ "תכתוב לי את שיעורי הבית"</button>
          <button className="big-choice good" onClick={() => setPhase('tutor')}>✅ "תהיה המורה הפרטי שלי"</button>
        </>
      )}
      {phase === 'wrong' && (
        <div className="feedback hint">
          <b>רגע — זו לא הדרך.</b>
          <p>הגשת עבודה שה-AI כתב במקומך אינה הוגנת ולא מלמדת אותך דבר. AI הוא כלי עזר, לא תחליף ללמידה שלך.</p>
          <button className="pixel-button" onClick={() => setPhase('choose')}>חזרה לבחירה נכונה</button>
        </div>
      )}
      {phase === 'tutor' && (
        <>
          <p className="instruction">בחרו נושא ומספר ימים, ובקשו תוכנית למידה + שאלת אימון.</p>
          <div className="form-row"><label>נושא:</label><select value={subject} onChange={e => setSubject(e.target.value)} className="pixel-input">{subjects.map(s => <option key={s}>{s}</option>)}</select></div>
          <div className="form-row"><label>ימים:</label><input type="range" min={1} max={7} value={days} onChange={e => setDays(+e.target.value)} /> <b>{days}</b></div>
          <button className="pixel-button" disabled={loading} onClick={makePlan}>{loading ? 'מכין תוכנית…' : 'הכן תוכנית ושאלה'}</button>
        </>
      )}
      {phase === 'plan' && plan && (
        <>
          <h4>תוכנית למידה</h4>
          <ul className="plan-list">{plan.plan.map((p, i) => <li key={i}>{p}</li>)}</ul>
          <h4>שאלת אימון</h4>
          <div className="quiz">
            <b>{plan.quiz[0].q}</b>
            <div className="choices">
              {plan.quiz[0].options.map(o => (
                <button key={o} onClick={() => setQuizAns({ pick: o })} className={quizAns.pick === o ? (o === plan.quiz[0].answer ? 'choice correct' : 'choice wrong') : 'choice'}>{o}</button>
              ))}
            </div>
            {quizAns.pick && <p className={quizAns.pick === plan.quiz[0].answer ? 'feedback good' : 'feedback hint'}>{quizAns.pick === plan.quiz[0].answer ? '✓ נכון! בקשת תרגול, לא את התשובה במקומך.' : '💡 לא בדיוק. זו בדיוק המטרה — לתרגל וללמוד.'}</p>}
          </div>
          <button className="pixel-button" disabled={!quizAns.pick} onClick={finish}>סיום המשימה</button>
        </>
      )}
    </QuestShell>
  );
}