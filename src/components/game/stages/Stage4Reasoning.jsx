import React, { useState } from 'react';

// Stage 4 — AI Reasoning. The player chooses the safest route through a
// damaged section by combining several clues (danger, time, energy, damage).
// There is no single fixed rule — this is where reasoning is appropriate.
const ROUTES = [
  { id: 'A', name: 'מסלול A — צינור עליון', danger: 'נמוכה', time: 'ארוך', energy: 'גבוה', damage: 'ללא', safe: false },
  { id: 'B', name: 'מסלול B — מעבר ישיר', danger: 'גבוהה', time: 'קצר', energy: 'נמוך', damage: 'מכונה פגומה באמצע', safe: false },
  { id: 'C', name: 'מסלול C — עוקף מקורר', danger: 'נמוכה', time: 'בינוני', energy: 'בינוני', damage: 'ללא', safe: true },
  { id: 'D', name: 'מסלול D — מנהרה תת-קרקעית', danger: 'בינונית', time: 'קצר', energy: 'גבוה', damage: 'סדקים', safe: false },
];

const CLUES = [
  'האנרגיה במערכת מוגבלת — יש להימנע ממסלולים צורכי אנרגיה גבוהה.',
  'במעבר הישיר יש מכונה פגומה שעלולה לקרוס.',
  'המסלול העוקף מקורר וללא נזק מבני — זמן המעבר סביר.',
];

export default function Stage4Reasoning({ accent, onSolved, onClose }) {
  const [picked, setPicked] = useState(null);
  const [tried, setTried] = useState([]);

  const choose = (r) => {
    if (picked && picked.safe) return;
    setPicked(r);
    if (r.safe) {
      setTimeout(onSolved, 600);
    } else {
      setTried(t => t.includes(r.id) ? t : [...t, r.id]);
    }
  };

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: accent, marginBottom: '.3rem' }}>🧠 היסק AI</div>
      <p style={{ fontSize: '.88rem', lineHeight: 1.5, marginBottom: '.5rem' }}>בחרו את המסלול הבטוח ביותר דרך המקטע הפגוע. שקלו את כל הגורמים יחד.</p>

      <div style={{ background: '#1e1b4b', border: `2px solid ${accent}`, borderRadius: 8, padding: '.5rem .7rem', marginBottom: '.6rem' }}>
        <div style={{ fontWeight: 800, fontSize: '.82rem', color: accent, marginBottom: '.2rem' }}>רמזים</div>
        <ul style={{ margin: 0, paddingInlineStart: '1.1rem', fontSize: '.8rem', lineHeight: 1.5 }}>
          {CLUES.map((c, i) => <li key={i}>{c}</li>)}
        </ul>
      </div>

      <div style={{ display: 'grid', gap: '.5rem' }}>
        {ROUTES.map(r => {
          const isPicked = picked && picked.id === r.id && r.safe;
          const isWrong = tried.includes(r.id) && !(picked && picked.id === r.id && r.safe);
          return (
            <button
              key={r.id}
              onClick={() => choose(r)}
              disabled={picked && picked.safe}
              style={{
                textAlign: 'right', cursor: (picked && picked.safe) ? 'default' : 'pointer', padding: '.55rem .75rem', borderRadius: 8,
                border: `2px solid ${isPicked ? '#22c55e' : isWrong ? '#fca5a5' : accent + '88'}`,
                background: isPicked ? '#052e16' : isWrong ? '#3b0a0a' : '#0e1a2a',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '.85rem', color: isPicked ? '#86efac' : isWrong ? '#fca5a5' : accent }}>{r.name}</div>
              <div style={{ fontSize: '.76rem', color: '#cbd5e1' }}>סכנה: {r.danger} · זמן: {r.time} · אנרגיה: {r.energy} · נזק: {r.damage}</div>
              {isWrong && <div style={{ fontSize: '.76rem', color: '#fca5a5', marginTop: '.15rem' }}>✗ לא בטוח — שקלו שוב את הרמזים</div>}
              {isPicked && <div style={{ fontSize: '.76rem', color: '#86efac', marginTop: '.15rem' }}>✓ המסלול הבטוח ביותר</div>}
            </button>
          );
        })}
      </div>

      {picked && picked.safe && <p style={{ color: '#22c55e', fontWeight: 800, textAlign: 'center', marginTop: '.6rem' }}>✓ עברתם במסלול הבטוח!</p>}

      <div style={{ marginTop: '.8rem', textAlign: 'center' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer', fontSize: '.8rem' }}>סגירה</button>
      </div>
    </div>
  );
}