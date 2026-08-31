import React, { useState } from 'react';
import { pickStage4Brief, stage4ResultFor } from '@/lib/stages';

const button = (accent, selected = false) => ({
  padding: '.6rem', borderRadius: 8, border: `2px solid ${selected ? '#22c55e' : accent}`,
  background: selected ? '#052e16' : '#102a43', color: '#eaf6ff', fontWeight: 800, cursor: 'pointer',
});

const PART_HELP = {
  goal: 'מה בדיוק רוצים ליצור?',
  audience: 'למי התוצאה צריכה להתאים?',
  details: 'אילו דברים חייבים להופיע?',
  style: 'איך התוצאה צריכה להיראות ולהרגיש?',
};

export default function Stage4Reasoning({ accent, onSolved, onClose }) {
  const [brief] = useState(pickStage4Brief);
  const [choiceOrder] = useState(() => Object.fromEntries(brief.parts.map(part => [part.id, Math.random() < .5 ? [...part.choices].reverse() : part.choices])));
  const [picked, setPicked] = useState({});
  const [phase, setPhase] = useState('build');
  const [result, setResult] = useState(null);
  const complete = brief.parts.every(part => picked[part.id]);
  const missedParts = brief.parts.filter(part => !picked[part.id]?.precise);
  const prompt = brief.parts.map(part => picked[part.id]?.text).filter(Boolean).join('. ');

  const generate = () => {
    setResult(stage4ResultFor(brief, picked));
    setPhase('result');
  };

  return <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>✨ מעבדת התמונות: {brief.title}</div>
    {phase === 'build' ? <>
      <p style={{ lineHeight: 1.55 }}><b>המשימה:</b> {brief.instruction}</p>
      <div style={{ display: 'grid', gap: '.6rem' }}>{brief.parts.map(part => <fieldset key={part.id} style={{ border: `2px solid ${accent}`, borderRadius: 8, padding: '.55rem' }}>
        <legend style={{ color: '#fde68a', fontWeight: 900 }}>{part.label}</legend>
        <div style={{ marginBottom: '.45rem', color: '#bae6fd', fontWeight: 700 }}>{PART_HELP[part.id]}</div>
        <div className="answer-menu" style={{ display: 'flex', gap: '.45rem', flexWrap: 'wrap' }}>{choiceOrder[part.id].map(([text, isPrecise]) => <button key={text} data-precise={isPrecise} onClick={() => setPicked(current => ({ ...current, [part.id]: { text, precise: isPrecise } }))} style={{ ...button(accent, picked[part.id]?.text === text), flex: 1, minWidth: 190 }}>{picked[part.id]?.text === text ? '✓ ' : ''}{text}</button>)}</div>
      </fieldset>)}</div>
      <div style={{ marginTop: '.65rem', padding: '.7rem', borderRadius: 8, background: '#06121f' }}><b style={{ color: accent }}>הפרומפט:</b><br />{prompt || 'בחרו את ארבעת החלקים...'}</div>
      <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button disabled={!complete} onClick={generate} style={{ ...button(accent), opacity: complete ? 1 : .5 }}>✨ יצירת תמונה מהפרומפט</button></div>
    </> : <>
      <p style={{ lineHeight: 1.5 }}>זו התמונה שנוצרה מהשילוב שבחרתם:</p>
      {result && <img src={result.src} alt={`תוצאת הפרומפט למשימת ${brief.title}`} style={{ display: 'block', width: '100%', aspectRatio: '16/9', objectFit: 'cover', border: `3px solid ${result.correct ? '#22c55e' : '#f87171'}`, borderRadius: 9 }} />}
      {result && <p style={{ padding: '.7rem', borderRadius: 8, background: result.correct ? '#052e16' : '#3b0a0a', color: result.correct ? '#86efac' : '#fca5a5', fontWeight: 800 }}>
        {result.feedback}{!result.correct && missedParts.length > 1 ? ` צריך לדייק גם: ${missedParts.map(part => part.label).join(' · ')}. נסו שוב.` : !result.correct ? ' נסו שוב.' : ''}
      </p>}
      {result?.correct ? <div style={{ textAlign: 'center' }}><button onClick={onSolved} style={button(accent)}>✓ סיום המעבדה</button></div> : <div style={{ textAlign: 'center' }}><button onClick={() => { setPhase('build'); setResult(null); }} style={button('#facc15')}>↻ הבנתי — לשנות ולנסות שוב</button></div>}
    </>}
    <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
  </div>;
}
