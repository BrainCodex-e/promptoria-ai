import React, { useState } from 'react';
import { STAGE1_SCENARIOS, STAGE1_TOOLS, isStage1AnswerCorrect } from '@/lib/stage1Lesson';

export default function Stage1ToolChoice({ accent, onSolved }) {
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const scenario = STAGE1_SCENARIOS[index];

  const choose = toolId => {
    setFeedback({ correct: isStage1AnswerCorrect(scenario.id, toolId), toolId });
  };

  const next = () => {
    if (index === STAGE1_SCENARIOS.length - 1) onSolved();
    else { setIndex(i => i + 1); setFeedback(null); }
  };

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.25rem', fontWeight: 900, color: accent }}>🧰 בוחרים את הכלי הנכון</div>
      <p style={{ color: '#cbd5e1', fontSize: '.95rem' }}>מצב {index + 1} מתוך {STAGE1_SCENARIOS.length} · בחרו כלי, קבלו משוב ונסו שוב אם צריך</p>
      <p style={{ fontSize: '1.1rem', lineHeight: 1.55, fontWeight: 700 }}>{scenario.prompt}</p>
      <div style={{ display: 'grid', gap: '.55rem' }}>
        {STAGE1_TOOLS.map(tool => (
          <button key={tool.id} onClick={() => choose(tool.id)} disabled={feedback?.correct} style={{
            padding: '.7rem', borderRadius: 8, textAlign: 'right', cursor: feedback?.correct ? 'default' : 'pointer',
            border: `2px solid ${feedback?.toolId === tool.id ? (feedback.correct ? '#22c55e' : '#fca5a5') : accent + '88'}`,
            background: feedback?.toolId === tool.id ? (feedback.correct ? '#052e16' : '#3b0a0a') : '#0e1a2a',
            color: '#eaf6ff', fontWeight: 800,
          }}><span style={{ fontSize: '1rem' }}>{tool.label}</span><small style={{ display: 'block', color: '#cbd5e1', marginTop: '.2rem' }}>{tool.description}</small></button>
        ))}
      </div>
      {feedback && (
        <div style={{ marginTop: '.75rem', padding: '.65rem', borderRadius: 8, background: feedback.correct ? '#052e16' : '#3b0a0a', color: feedback.correct ? '#86efac' : '#fca5a5', lineHeight: 1.45 }}>
          <b>{feedback.correct ? '✓ נכון!' : 'עוד לא — נסו כלי אחר.'}</b>
          {feedback.correct && <><div>{scenario.explanation}</div><div style={{ marginTop: '.3rem', color: '#fde68a' }}>💡 כלל לזכור: {scenario.rule}</div></>}
        </div>
      )}
      {feedback?.correct && <div style={{ textAlign: 'center', marginTop: '.8rem' }}>
        <button onClick={next} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.55rem 1.3rem', fontWeight: 900, cursor: 'pointer' }}>
          {index === STAGE1_SCENARIOS.length - 1 ? 'סיום המשימה ✓' : 'למצב הבא ←'}
        </button>
      </div>}
    </div>
  );
}
