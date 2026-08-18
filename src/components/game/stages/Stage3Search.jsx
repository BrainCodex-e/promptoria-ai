import React, { useState } from 'react';
import { matchesArchiveCode } from '@/lib/stages';

const RECORDS = [
  { id: 'a', title: 'רשומת תחזוקה', body: 'המכונה נוקתה ב-12.3. יש לאפס את הלחץ אחרי הפעלה.' },
  { id: 'b', title: 'מדריך הגדרה', body: 'קוד ההגדרה התקני למכונה זו הוא 4-7-2. יש להזין אותו לאחר איפוס.' },
  { id: 'c', title: 'יומן תקלות', body: 'תקלה קודמת: לחץ נמוך. נפתר על ידי החלפת שסתום 3.' },
  { id: 'd', title: 'מפרט טכני', body: 'המכונה צורכת 220V. טמפרטורת עבודה מירבית 60°C.' },
];

export default function Stage3Search({ accent, onSolved, onClose }) {
  const [opened, setOpened] = useState([]);
  const [code, setCode] = useState('');
  const [feedback, setFeedback] = useState('');
  const [done, setDone] = useState(false);
  const open = id => setOpened(current => current.includes(id) ? current : [...current, id]);
  const check = event => {
    event.preventDefault();
    if (matchesArchiveCode(code)) { setDone(true); setFeedback(''); }
    else setFeedback('הקוד לא מתאים. חפשו רשומה שמדברת במפורש על קוד ההגדרה.');
  };

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>🔎 משימת הארכיון</div>
      <p style={{ fontSize: '1rem', lineHeight: 1.55 }}><b>המטרה:</b> פתחו מגירות, מצאו מקור שמכיל את קוד ההגדרה, ואז הזינו אותו בקונסולה. אל תנחשו.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '.65rem' }}>
        {RECORDS.map(record => {
          const isOpen = opened.includes(record.id);
          return <button key={record.id} onClick={() => open(record.id)} style={{ minHeight: 105, textAlign: 'right', padding: '.75rem', borderRadius: 8, border: `2px solid ${isOpen ? accent : accent + '88'}`, background: isOpen ? '#102a43' : '#0e1a2a', color: '#eaf6ff', cursor: 'pointer' }}>
            <b style={{ color: accent, fontSize: '.95rem' }}>{isOpen ? '📄' : '🗄️'} {record.title}</b>
            <span style={{ display: 'block', marginTop: '.35rem', lineHeight: 1.4, color: '#cbd5e1' }}>{isOpen ? record.body : 'לחצו לפתיחת המגירה'}</span>
          </button>;
        })}
      </div>
      <form onSubmit={check} style={{ marginTop: '.9rem', padding: '.8rem', border: `2px solid ${accent}`, borderRadius: 8, background: '#06121f', textAlign: 'center' }}>
        <label htmlFor="archive-code" style={{ display: 'block', fontWeight: 800, marginBottom: '.45rem' }}>⌨️ קונסולת הקוד</label>
        <input id="archive-code" dir="ltr" inputMode="numeric" maxLength={3} value={code} disabled={done} onChange={event => { setCode(event.target.value.replace(/\D/g, '').slice(0, 3)); setFeedback(''); }} placeholder="___" style={{ width: 130, padding: '.55rem', textAlign: 'center', letterSpacing: '.45rem', fontSize: '1.3rem', fontWeight: 900, border: `3px solid ${accent}`, borderRadius: 7 }} />
        <button disabled={done || code.length !== 3} style={{ marginRight: '.6rem', background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.55rem 1rem', fontWeight: 900, cursor: 'pointer' }}>בדיקת קוד</button>
      </form>
      {feedback && <p style={{ color: '#fca5a5', fontWeight: 800 }}>{feedback}</p>}
      {done && <div style={{ marginTop: '.8rem', padding: '.8rem', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8, lineHeight: 1.5 }}>
        <b style={{ color: '#86efac' }}>✓ מצאתם ואימתתם את הקוד!</b><br />חיפוש ושליפה פירושם למצוא תשובה שכבר קיימת במקור מתאים. AI לא צריך להמציא מידע שאפשר לבדוק.
        <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={onSolved} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>הפעלת המכונה ←</button></div>
      </div>}
      <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
    </div>
  );
}
