import React, { useState } from 'react';
import QuestShell from './QuestShell';
import { useGame } from '../GameProvider';
import { regions } from '@/lib/gameData';

const examples = [
  { id: 0, emoji: '🔥', label: 'דרקון חם', type: 'hot' },
  { id: 1, emoji: '🔥', label: 'דרקון חם', type: 'hot' },
  { id: 2, emoji: '❄️', label: 'דרקון קר', type: 'cold' },
  { id: 3, emoji: '🌿', label: 'דרקון יער', type: 'forest' },
];

export default function QuestTraining({ id, onClose, onComplete }) {
  const game = useGame();
  const region = regions.find(r => r.id === id);
  const [selected, setSelected] = useState([0, 1]);
  const [tested, setTested] = useState(false);
  const [solved, setSolved] = useState(false);
  const toggle = i => setSelected(s => s.includes(i) ? s.filter(x => x !== i) : [...s, i]);
  const types = selected.map(i => examples[i].type);
  const balanced = types.includes('cold') && types.includes('forest');
  const finish = () => { onComplete(id); setSolved(true); };
  if (solved) return <QuestShell id={id} onClose={onClose}><div className="success-screen"><h2>🌱 המודל זיהה נכון!</h2><p>קיבלתם <b>{region.item}</b> · 🏅 {region.badge}</p><button className="pixel-button" onClick={onClose}>חזרה לכפר</button></div></QuestShell>;
  return (
    <QuestShell id={id} onClose={onClose}>
      <p className="instruction">בחרו דוגמאות לאימון המסווג, ואז בדקו אותו על דרקון יער 🌿 חדש.</p>
      <div className="training-grid">
        {examples.map(e => (
          <button key={e.id} onClick={() => toggle(e.id)} className={selected.includes(e.id) ? 'creature-card active' : 'creature-card'}>
            <span style={{ fontSize: '2.5rem' }}>{e.emoji}</span><b>{e.label}</b>
            <small>{selected.includes(e.id) ? '✓ באימון' : 'הוספה לאימון'}</small>
          </button>
        ))}
      </div>
      <button className="pixel-button" disabled={!selected.length} onClick={() => setTested(true)}>בדיקת המודל על דרקון יער 🌿</button>
      {tested && !balanced && (
        <div className="feedback hint">
          <b>המודל ניחש: דרקון חם 🔥 — טעות!</b>
          <p>רוב הדוגמאות היו חמות, אז המודל "הוטה" לעבר תשובה חמה. אימון לא מאוזן יוצר הטיה.</p>
          <button className="choice" onClick={() => setTested(false)}>הוסיפו דוגמאות קרות וירוקות ונסו שוב</button>
        </div>
      )}
      {tested && balanced && (
        <div className="success-screen">
          <h2>🌱 המודל זיהה נכון: דרקון יער!</h2>
          <p>דוגמאות מגוונות = מודל מאוזן יותר. עדיין כדאי לבדוק אותו על דוגמאות חדשות.</p>
          <button className="pixel-button" onClick={finish}>קבלת {region.item}</button>
        </div>
      )}
    </QuestShell>
  );
}