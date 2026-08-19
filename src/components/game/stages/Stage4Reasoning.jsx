import React, { useMemo, useState } from 'react';
import { pickStage4Brief, shuffleStage4Candidates } from '@/lib/stages';

const button = (accent, selected = false) => ({
  padding: '.6rem', borderRadius: 8, border: `2px solid ${selected ? '#22c55e' : accent}`,
  background: selected ? '#052e16' : '#102a43', color: '#eaf6ff', fontWeight: 800, cursor: 'pointer',
});

export default function Stage4Reasoning({ accent, onSolved, onClose }) {
  const [brief] = useState(pickStage4Brief);
  const [picked, setPicked] = useState({});
  const [phase, setPhase] = useState('build');
  const [feedback, setFeedback] = useState('');
  const candidates = useMemo(() => shuffleStage4Candidates(brief.candidates), [brief]);
  const complete = brief.parts.every(part => picked[part.id]);
  const precise = brief.parts.every(part => picked[part.id]?.precise);
  const prompt = brief.parts.map(part => picked[part.id]?.text).filter(Boolean).join('. ');

  const generate = () => {
    if (!precise) { setFeedback('הפרומפט עדיין מעורפל. בחרו מטרה, קהל, פרטים וסגנון מדויקים יותר.'); return; }
    setFeedback(''); setPhase('evaluate');
  };

  return <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>✨ מעבדת התמונות: {brief.title}</div>
    {phase === 'build' ? <>
      <p style={{ lineHeight: 1.55 }}><b>המשימה:</b> {brief.instruction}</p>
      <div style={{ display: 'grid', gap: '.6rem' }}>{brief.parts.map(part => <fieldset key={part.id} style={{ border: `2px solid ${accent}`, borderRadius: 8, padding: '.55rem' }}>
        <legend style={{ color: '#fde68a', fontWeight: 900 }}>{part.label}</legend>
        <div style={{ display: 'flex', gap: '.45rem', flexWrap: 'wrap' }}>{part.choices.map(([text, isPrecise]) => <button key={text} onClick={() => { setPicked(current => ({ ...current, [part.id]: { text, precise: isPrecise } })); setFeedback(''); }} style={{ ...button(accent, picked[part.id]?.text === text), flex: 1, minWidth: 190 }}>{picked[part.id]?.text === text ? '✓ ' : ''}{text}</button>)}</div>
      </fieldset>)}</div>
      <div style={{ marginTop: '.65rem', padding: '.7rem', borderRadius: 8, background: '#06121f' }}><b style={{ color: accent }}>הפרומפט:</b><br />{prompt || 'בחרו את ארבעת החלקים...'}</div>
      {feedback && <p style={{ color: '#fca5a5', fontWeight: 800 }}>{feedback}</p>}
      <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button disabled={!complete} onClick={generate} style={{ ...button(accent), opacity: complete ? 1 : .5 }}>✨ יצירת שלוש תמונות</button></div>
    </> : <>
      <p style={{ lineHeight: 1.5 }}>אותו פרומפט יכול להוביל לתוצאות שונות. בדקו איזו תמונה מקיימת <b>את כל ארבע הדרישות</b>.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '.55rem' }}>{candidates.map(candidate => <button key={candidate.id} onClick={() => { setFeedback(candidate.feedback); if (candidate.correct) setPhase('done'); }} style={{ padding: '.35rem', borderRadius: 9, border: `3px solid ${accent}`, background: '#06121f', color: '#eaf6ff', cursor: 'pointer' }}>
        <img src={candidate.src} alt={`תמונה מועמדת למשימת ${brief.title}`} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 5 }} />
        <b>בחירת תמונה</b>
      </button>)}</div>
      {feedback && <p style={{ padding: '.7rem', borderRadius: 8, background: phase === 'done' ? '#052e16' : '#3b0a0a', color: phase === 'done' ? '#86efac' : '#fca5a5', fontWeight: 800 }}>{feedback}</p>}
      {phase === 'done' && <div style={{ textAlign: 'center' }}><button onClick={onSolved} style={button(accent)}>✓ סיום המעבדה</button></div>}
      {phase !== 'done' && <button onClick={() => setPhase('build')} style={button('#94a3b8')}>← שיפור הפרומפט</button>}
    </>}
    <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
  </div>;
}
