import React, { useState } from 'react';

const ROUTES = [
  { id: 'A', name: 'צינור עליון', facts: 'סכנה נמוכה · זמן ארוך · אנרגיה גבוהה', safe: false, why: 'האנרגיה מוגבלת, והמסלול הזה צורך יותר מדי.' },
  { id: 'B', name: 'מעבר ישיר', facts: 'סכנה גבוהה · זמן קצר · מכונה פגומה', safe: false, why: 'הדרך קצרה, אבל המכונה הפגומה עלולה לקרוס.' },
  { id: 'C', name: 'מעקף מקורר', facts: 'סכנה נמוכה · זמן בינוני · אנרגיה בינונית', safe: true },
  { id: 'D', name: 'מנהרה', facts: 'סכנה בינונית · זמן קצר · סדקים בקירות', safe: false, why: 'הסדקים הופכים את המנהרה לבחירה מסוכנת.' },
];
const CLUES = ['⚡ האנרגיה במערכת מוגבלת', '🔧 במעבר הישיר יש מכונה פגומה', '❄️ המעקף מקורר וללא נזק מבני'];

export default function Stage4Reasoning({ accent, onSolved, onClose }) {
  const [evidence, setEvidence] = useState([]);
  const [picked, setPicked] = useState(null);
  const ready = evidence.length === CLUES.length;

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>🧠 לוח ההחלטות</div>
      <p style={{ fontSize: '1rem', lineHeight: 1.55 }}><b>המטרה:</b> אספו את שלושת הרמזים, השוו בין המסלולים ובחרו בדרך הבטוחה. החלטה טובה נשענת על ראיות.</p>
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '.8rem' }}>
        {CLUES.map((clue, index) => <button key={clue} onClick={() => setEvidence(current => current.includes(index) ? current : [...current, index])} style={{ flex: 1, minWidth: 150, padding: '.7rem', borderRadius: 8, border: `2px solid ${evidence.includes(index) ? '#22c55e' : accent}`, background: evidence.includes(index) ? '#052e16' : '#102a43', color: '#eaf6ff', fontWeight: 800, cursor: 'pointer' }}>{evidence.includes(index) ? '✓ ' : '🔍 '}{clue}</button>)}
      </div>
      {!ready && <p style={{ color: '#fde68a', fontWeight: 800 }}>אספו עוד {CLUES.length - evidence.length} רמזים לפני שבוחרים.</p>}
      <div style={{ display: 'grid', gap: '.55rem' }}>
        {ROUTES.map(route => {
          const selected = picked?.id === route.id;
          return <button key={route.id} onClick={() => setPicked(route)} disabled={!ready || picked?.safe} style={{ textAlign: 'right', padding: '.7rem', borderRadius: 8, border: `2px solid ${selected ? (route.safe ? '#22c55e' : '#fca5a5') : accent + '88'}`, background: selected ? (route.safe ? '#052e16' : '#3b0a0a') : '#0e1a2a', color: '#eaf6ff', opacity: ready ? 1 : .55, cursor: ready ? 'pointer' : 'not-allowed' }}>
            <b style={{ color: selected ? (route.safe ? '#86efac' : '#fca5a5') : accent }}>מסלול {route.id} — {route.name}</b>
            <span style={{ display: 'block', color: '#cbd5e1', marginTop: '.2rem' }}>{route.facts}</span>
            {selected && !route.safe && <span style={{ display: 'block', color: '#fca5a5', marginTop: '.25rem' }}>לא הפעם: {route.why}</span>}
          </button>;
        })}
      </div>
      {picked?.safe && <div style={{ marginTop: '.8rem', padding: '.8rem', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8, lineHeight: 1.5 }}>
        <b style={{ color: '#86efac' }}>✓ החלטה מבוססת ראיות!</b><br />חשיבה עם AI יכולה לעזור להשוות כמה גורמים, אבל אדם צריך לבדוק את העובדות ולאשר החלטה חשובה.
        <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={onSolved} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>אישור המסלול ←</button></div>
      </div>}
      <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
    </div>
  );
}
