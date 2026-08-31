import React, { useState } from 'react';
import { matchesRagMethod, pickStage3FollowUp } from '@/lib/stages';

export default function Stage3Search({ accent, fragments = [], onSolved, onClose }) {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [followUp] = useState(pickStage3FollowUp);
  const [followUpAnswer, setFollowUpAnswer] = useState(null);
  const correct = matchesRagMethod(answer);
  const followUpCorrect = followUpAnswer === followUp.answer;

  return <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>🔎 מפענחים את השיטה</div>
    <p style={{ lineHeight: 1.55 }}>הגבישים שאספתם מכילים את שלושת הצעדים. קראו אותם והקלידו את האות הראשונה של כל מילה באנגלית.</p>
    <div style={{ display: 'grid', gap: '.55rem' }}>{fragments.map(item => <div key={item.id} style={{ padding: '.65rem', border: `2px solid ${accent}`, borderRadius: 8, background: '#102a43' }}><b style={{ color: '#86efac' }}>{item.title}</b><br />{item.text}</div>)}</div>
    <form onSubmit={event => { event.preventDefault(); setChecked(true); }} style={{ textAlign: 'center', marginTop: '.9rem' }}>
      <label htmlFor="rag-answer" style={{ display: 'block', fontWeight: 900 }}>מה שם השיטה?</label>
      <input id="rag-answer" dir="ltr" maxLength={3} value={answer} onChange={event => { setAnswer(event.target.value.replace(/[^a-z]/gi, '')); setChecked(false); }} placeholder="___" style={{ width: 130, margin: '.5rem', padding: '.55rem', textAlign: 'center', letterSpacing: '.35rem', fontSize: '1.3rem', fontWeight: 900, border: `3px solid ${checked && !correct ? '#f87171' : accent}`, borderRadius: 7 }} />
      <button disabled={answer.length !== 3} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.55rem 1rem', fontWeight: 900, cursor: 'pointer' }}>בדיקה</button>
    </form>
    {checked && !correct && <p style={{ color: '#fca5a5', fontWeight: 800 }}>לא בדיוק. חברו את האותיות R, A ו־G לפי סדר הגבישים.</p>}
    {checked && correct && <div style={{ marginTop: '.8rem', padding: '.8rem', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8, lineHeight: 1.5 }}>
      <b style={{ color: '#86efac' }}>✓ הפעלתם את סדר ה־RAG:</b> אחזור מקור אמין ← צירוף המידע ← יצירת תשובה לבדיקה.
      <div style={{ marginTop: '.7rem', fontWeight: 900, color: '#fde68a' }}>שאלת יישום אקראית:</div>
      <div style={{ margin: '.35rem 0', fontWeight: 800 }}>{followUp.question}</div>
      <div className="answer-menu" style={{ display: 'grid', gap: '.4rem' }}>{followUp.options.map(option => <button type="button" key={option} onClick={() => setFollowUpAnswer(option)} style={{ padding: '.55rem', border: `2px solid ${followUpAnswer === option ? accent : '#64748b'}`, borderRadius: 7, background: followUpAnswer === option ? '#102a43' : '#06121f', color: '#eaf6ff', fontWeight: 800, cursor: 'pointer' }}>{option}</button>)}</div>
      {followUpAnswer && <p style={{ color: followUpCorrect ? '#86efac' : '#fca5a5', fontWeight: 800 }}>{followUpCorrect ? '✓ נכון — הבנתם כיצד משתמשים ב־RAG.' : 'עוד לא. חשבו איך מקורות אמינים עוזרים לתשובה.'}</p>}
      {followUpCorrect && <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={onSolved} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>סיום המסלול ←</button></div>}
    </div>}
    <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
  </div>;
}
