import React, { useState } from 'react';

// Stage 3 — Search / Retrieval. The machine needs a configuration code that
// already exists in the archive. The player inspects short records and
// retrieves the correct code — no reasoning from scratch needed.
const RECORDS = [
  { id: 'a', title: 'רשומת תחזוקה', body: 'המכונה נוקתה ב-12.3. יש לאפס את הלחץ אחרי הפעלה.', code: null },
  { id: 'b', title: 'מדריך הגדרה', body: 'קוד ההגדרה התקני למכונה זו הוא 4-7-2. יש להזין אותו לאחר איפוס.', code: '4-7-2' },
  { id: 'c', title: 'יומן תקלות', body: 'תקלה קודמת: לחץ נמוך. נפתר על ידי החלפת שסתום 3.', code: null },
  { id: 'd', title: 'מפרט טכני', body: 'המכונה צורכת 220V. טמפרטורת עבודה מירבית 60°C.', code: null },
];

export default function Stage3Search({ accent, onSolved, onClose }) {
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [done, setDone] = useState(false);

  const choose = (r) => {
    if (done) return;
    setPicked(r.id);
    if (r.code) {
      setWrong(null);
      setDone(true);
      setTimeout(onSolved, 600);
    } else {
      setWrong(r.id);
    }
  };

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: accent, marginBottom: '.3rem' }}>🔎 חיפוש ושליפה</div>
      <div style={{ background: '#1e1b4b', border: `2px solid #fca5a5`, borderRadius: 8, padding: '.6rem .8rem', marginBottom: '.8rem' }}>
        <div style={{ color: '#fca5a5', fontWeight: 800, fontSize: '.85rem' }}>⚠ שגיאת מכונה</div>
        <div style={{ fontSize: '.85rem' }}>נדרש קוד הגדרה. הקוד אינו מוכר — חפשו אותו בארכיון.</div>
      </div>

      <p style={{ fontSize: '.88rem', marginBottom: '.5rem' }}>בחנו את הרשומות ובחרו את זו שמכילה את קוד ההגדרה:</p>
      <div style={{ display: 'grid', gap: '.5rem' }}>
        {RECORDS.map(r => {
          const isPicked = picked === r.id && r.code;
          const isWrong = wrong === r.id;
          return (
            <button
              key={r.id}
              onClick={() => choose(r)}
              disabled={done}
              style={{
                textAlign: 'right', cursor: done ? 'default' : 'pointer', padding: '.6rem .8rem', borderRadius: 8,
                border: `2px solid ${isPicked ? '#22c55e' : isWrong ? '#fca5a5' : accent + '88'}`,
                background: isPicked ? '#052e16' : isWrong ? '#3b0a0a' : '#0e1a2a', color: '#eaf6ff',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '.85rem', color: isPicked ? '#86efac' : isWrong ? '#fca5a5' : accent }}>{r.title}</div>
              <div style={{ fontSize: '.8rem', color: '#cbd5e1' }}>{r.body}</div>
              {isPicked && <div style={{ fontSize: '.8rem', color: '#86efac', fontWeight: 800, marginTop: '.2rem' }}>✓ נמצא קוד: {r.code}</div>}
              {isWrong && <div style={{ fontSize: '.78rem', color: '#fca5a5', marginTop: '.2rem' }}>✗ אין כאן קוד הגדרה</div>}
            </button>
          );
        })}
      </div>

      {done && <p style={{ color: '#22c55e', fontWeight: 800, textAlign: 'center', marginTop: '.6rem' }}>✓ הקוד נשלף והוזן למכונה!</p>}

      <div style={{ marginTop: '.8rem', textAlign: 'center' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer', fontSize: '.8rem' }}>סגירה</button>
      </div>
    </div>
  );
}