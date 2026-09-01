import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';
import { aiTutor } from '@/lib/aiService';

const opts = {
  goal: ['לסכם פרק במדעים', 'לתרגל שאלות', 'להסביר מושג'],
  context: ['לקראת מבחן בכיתה ח\'', 'לשם העניין', 'לפרויקט כיתתי'],
  audience: ['תלמידי כיתה ח\'', 'מבוגרים', 'ילדים צעירים'],
  format: ['3 נקודות עיקריות ודוגמה', 'טקסט חופשי', 'טבלה'],
  constraints: ['אל תכתוב את התשובות במקומי', 'ללא הגבלה', 'קצר ככל האפשר'],
};
const keys = ['goal', 'context', 'audience', 'format', 'constraints'];
const labels = { goal: 'מטרה', context: 'הקשר', audience: 'קהל', format: 'פורמט', constraints: 'מגבלות' };

export default function QuestPrompts({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [sel, setSel] = useState({ goal: '', context: '', audience: '', format: '', constraints: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [solved, setSolved] = useState(false);
  const ready = keys.every(k => sel[k]);
  const build = async () => {
    setLoading(true);
    const r = await aiTutor('improve_prompt', sel);
    setResult(r); setLoading(false); onComplete(id); setSolved(true);
  };
  if (solved && result) return (
    <QuestShell id={id} onClose={onClose}>
      <div className="compare">
        <div className="answer-card weak"><h4>פרומפט חלש: "תעזור לי ללמוד"</h4><p>{result.weak_answer}</p></div>
        <div className="answer-card good"><h4>הפרומפט המשופר שלכם</h4><p>{result.improved_answer}</p></div>
      </div>
      <p className="feedback good">💡 {result.tip}</p>
      <div className="success-screen"><p>קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div>
    </QuestShell>
  );
  return (
    <QuestShell id={id} onClose={onClose}>
      <p className="instruction">בנו פרומפט טוב יותר מתוך "תעזור לי ללמוד" — בחרו פרט מכל קטגוריה.</p>
      {keys.map(k => (
        <div className="prompt-part" key={k}>
          <b>{labels[k]}</b>
          <div className="choices">
            {opts[k].map(o => <button key={o} onClick={() => setSel({ ...sel, [k]: o })} className={sel[k] === o ? 'choice active' : 'choice'}>{o}</button>)}
          </div>
        </div>
      ))}
      <div className="built-prompt"><b>הפרומפט שלכם:</b> {keys.map(k => sel[k]).filter(Boolean).join('. ') || '—'}</div>
      <button className="pixel-button" disabled={!ready || loading} onClick={build}>{loading ? 'משווה תשובות…' : 'השוו תשובות'}</button>
    </QuestShell>
  );
}
