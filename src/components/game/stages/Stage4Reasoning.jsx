import React, { useMemo, useState } from 'react';

const PARTS = [
  { id: 'goal', label: '🎯 מטרה', options: ['צרו מפת הרפתקה שמובילה לטירה', 'צרו מפה למשחק חיפוש אוצר'] },
  { id: 'audience', label: '👧 קהל', options: ['לילדים בני 8–12', 'למשפחה שיוצאת להרפתקה'] },
  { id: 'details', label: '🗺️ פרטים', options: ['שלושה מסלולים: ירוק בטוח, סגול יצירתי ואדום מסוכן', 'נהר, יער, מערת גבישים וגשר'] },
  { id: 'style', label: '🎨 סגנון', options: ['פנטזיה צבעונית, ברורה ושמחה', 'מפת משחק קסומה עם אור זהוב'] },
];

export default function Stage4Reasoning({ accent, onSolved, onClose }) {
  const [picked, setPicked] = useState({});
  const [generated, setGenerated] = useState(false);
  const [route, setRoute] = useState('');
  const ready = PARTS.every(part => picked[part.id]);
  const prompt = useMemo(() => PARTS.map(part => picked[part.id]).filter(Boolean).join('. '), [picked]);

  return <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
    <div style={{ fontSize: '1.45rem', fontWeight: 900, color: accent }}>✨ מעבדת הפרומפטים</div>
    {!generated ? <>
      <p style={{ lineHeight: 1.55 }}><b>בנו הוראה יצירתית:</b> בחרו חלק אחד מכל קבוצה. ככל שנותנים ל־AI יותר הקשר שימושי, קל לו יותר להציע תוצאה מתאימה.</p>
      <div style={{ display: 'grid', gap: '.65rem' }}>{PARTS.map(part => <fieldset key={part.id} style={{ border: `2px solid ${accent}`, borderRadius: 8, padding: '.65rem' }}><legend style={{ color: '#fde68a', fontWeight: 900 }}>{part.label}</legend><div style={{ display: 'flex', gap: '.45rem', flexWrap: 'wrap' }}>{part.options.map(option => <button key={option} onClick={() => setPicked(current => ({ ...current, [part.id]: option }))} style={{ flex: 1, minWidth: 180, padding: '.55rem', borderRadius: 7, border: `2px solid ${picked[part.id] === option ? '#22c55e' : accent + '88'}`, background: picked[part.id] === option ? '#052e16' : '#102a43', color: '#eaf6ff', fontWeight: 800, cursor: 'pointer' }}>{picked[part.id] === option ? '✓ ' : ''}{option}</button>)}</div></fieldset>)}</div>
      <div style={{ marginTop: '.7rem', padding: '.7rem', background: '#06121f', borderRadius: 8 }}><b style={{ color: accent }}>הפרומפט שלכם:</b><br />{prompt || 'בחרו חלקים כדי לבנות את הפרומפט...'}</div>
      <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button disabled={!ready} onClick={() => setGenerated(true)} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.65rem 1.3rem', fontWeight: 900, opacity: ready ? 1 : .5, cursor: ready ? 'pointer' : 'not-allowed' }}>✨ הדמיית יצירת המפה</button></div>
    </> : <>
      <p style={{ lineHeight: 1.5 }}><b style={{ color: '#86efac' }}>התוצאה מוכנה!</b> עכשיו בדקו אותה. AI הציע אפשרויות — אתם מקבלים את ההחלטה.</p>
      <img src="/assets/world/stage4-generated-route-map.png" alt="מפת פנטזיה עם מסלול ירוק בטוח, מסלול סגול יצירתי ומסלול אדום מסוכן" style={{ display: 'block', width: '100%', maxHeight: 330, objectFit: 'cover', border: `3px solid ${accent}`, borderRadius: 10 }} />
      <p style={{ fontWeight: 900, color: '#fde68a' }}>משפחה רוצה דרך בטוחה ורגועה לטירה. באיזה מסלול תבחרו?</p>
      <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'center' }}>{[['green','🟢 ירוק'],['purple','🟣 סגול'],['red','🔴 אדום']].map(([id, label]) => <button key={id} onClick={() => setRoute(id)} style={{ padding: '.65rem 1rem', borderRadius: 8, border: `2px solid ${route === id ? (id === 'green' ? '#22c55e' : '#f87171') : accent}`, background: route === id ? (id === 'green' ? '#052e16' : '#3b0a0a') : '#102a43', color: '#eaf6ff', fontWeight: 900, cursor: 'pointer' }}>{label}</button>)}</div>
      {route && route !== 'green' && <p style={{ color: '#fca5a5', fontWeight: 800 }}>בדקו שוב: הפרומפט סימן את המסלול הבטוח בצבע ירוק.</p>}
      {route === 'green' && <div style={{ marginTop: '.8rem', padding: '.8rem', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8, lineHeight: 1.5 }}><b style={{ color: '#86efac' }}>✓ יצרתם וגם בדקתם!</b><br />פרומפט טוב נותן מטרה, קהל, פרטים וסגנון. AI יכול לעזור להמציא תמונה, סיפור או מסלול, אבל אתם בודקים ובוחרים.<div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={onSolved} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>סיום המעבדה ←</button></div></div>}
      <button onClick={() => { setGenerated(false); setRoute(''); }} style={{ marginTop: '.7rem', background: '#1e293b', color: '#eaf6ff', border: `2px solid ${accent}`, borderRadius: 8, padding: '.45rem .8rem', cursor: 'pointer' }}>← שינוי הפרומפט</button>
    </>}
    <div style={{ marginTop: '.8rem', textAlign: 'center' }}><button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer' }}>סגירה</button></div>
  </div>;
}
