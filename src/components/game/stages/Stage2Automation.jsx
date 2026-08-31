import React, { useState, useEffect, useRef } from 'react';
import { createAutomationSequence, matchesAutomationSequence } from '@/lib/stages';
import { ASSETS } from '@/game/assetUrls';

// Stage 2 — Automation. The player observes a repeating switch sequence,
// enters it into a locked chest, then activates the Automation Module so the
// machine runs the sequence by itself. Teaches: repetitive rule-based work
// should be automated.
const SWITCHES = [0, 1, 2, 3, 4];
const COLORS = ['#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'];
const TRIGGERS = ['בכל יום לימודים בשעה 17:00', 'כשאני מגיע/ה הביתה', 'בכל יום שישי בבוקר'];
const ACTIONS = ['להזכיר לי להכין את התיק למחר', 'להפעיל טיימר של 20 דקות לקריאה', 'להציג את רשימת המטלות השבועית'];

export default function Stage2Automation({ accent, onSolved, onClose }) {
  const [sequence] = useState(createAutomationSequence);
  const [phase, setPhase] = useState('discover'); // discover | watch | do | automate | done
  const [trigger, setTrigger] = useState(TRIGGERS[0]);
  const [action, setAction] = useState(ACTIONS[0]);
  const [simulated, setSimulated] = useState(false);
  const [lit, setLit] = useState(-1);
  const [sequenceStep, setSequenceStep] = useState(-1);
  const [code, setCode] = useState('');
  const [err, setErr] = useState(false);
  const [chestOpen, setChestOpen] = useState(false);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Play the repeating sequence on a loop while in "watch".
  useEffect(() => {
    if (phase !== 'watch') return;
    let i = 0;
    const tick = () => {
      const step = i % sequence.length;
      setSequenceStep(step);
      setLit(sequence[step]);
      timers.current.push(setTimeout(() => setLit(-1), 500));
      i++;
      timers.current.push(setTimeout(tick, step === sequence.length - 1 ? 1600 : 800));
    };
    setSequenceStep(-1);
    timers.current.push(setTimeout(tick, 1200));
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [phase, sequence]);

  const checkCode = (event) => {
    event.preventDefault();
    if (matchesAutomationSequence(code, sequence)) {
      setErr(false);
      setPhase('automate');
    } else {
      setErr(true);
    }
  };

  const switchBtn = (idx) => {
    const isLit = lit === idx;
    return (
      <button
        key={idx}
        type="button"
        disabled
        style={{
          width: 64, height: 84, borderRadius: 10, border: `3px solid ${accent}`,
          background: isLit ? COLORS[idx] : '#0e1a2a',
          boxShadow: isLit ? `0 0 18px ${COLORS[idx]}` : 'none',
          cursor: 'default',
          transition: 'background .1s, box-shadow .1s', color: '#06121f', fontWeight: 800, fontSize: '.9rem',
        }}
      >{idx + 1}</button>
    );
  };

  const switchRow = <div dir="ltr" style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', margin: '1rem 0' }}>{SWITCHES.map(switchBtn)}</div>;

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: accent, marginBottom: '.3rem' }}>🔄 אוטומציה</div>

      {phase === 'discover' && (
        <>
          <p style={{ lineHeight: 1.6 }}><b style={{ color: accent }}>אוטומציה היא כלל שהמחשב מבצע לבד שוב ושוב:</b> כשמשהו קורה — המחשב מבצע פעולה שקבענו מראש. בונים את הכלל פעם אחת וכך חוסכים זמן ולא שוכחים משימות חוזרות.</p>
          <p style={{ padding: '.65rem', background: '#102a43', borderRadius: 8, textAlign: 'center', fontWeight: 900 }}><span style={{ color: '#fde68a' }}>כש...</span> קורה הטריגר <span style={{ color: accent }}>← אז...</span> מתבצעת הפעולה</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto minmax(0,1fr)', alignItems: 'end', gap: '.6rem', background: '#06121f', border: `2px solid ${accent}`, borderRadius: 10, padding: '.8rem' }}>
            <label><b>1. מתי זה יקרה?</b><select value={trigger} onChange={event => { setTrigger(event.target.value); setSimulated(false); }} style={{ display: 'block', width: '100%', marginTop: '.35rem', padding: '.55rem', borderRadius: 6, color: '#111827' }}>{TRIGGERS.map(value => <option key={value}>{value}</option>)}</select></label>
            <span style={{ color: accent, fontSize: '1.5rem', fontWeight: 900 }}>←</span>
            <label><b>2. מה יקרה?</b><select value={action} onChange={event => { setAction(event.target.value); setSimulated(false); }} style={{ display: 'block', width: '100%', marginTop: '.35rem', padding: '.55rem', borderRadius: 6, color: '#111827' }}>{ACTIONS.map(value => <option key={value}>{value}</option>)}</select></label>
          </div>
          <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={() => setSimulated(true)} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>▶ הרצת האוטומציה לשלושה ימים</button></div>
          {simulated && <div style={{ marginTop: '.8rem', padding: '.8rem', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8 }}>
            {['יום ראשון', 'יום שני', 'יום שלישי'].map(day => <div key={day} style={{ margin: '.25rem 0' }}>✓ {day}: {trigger} ← {action}</div>)}
            <p style={{ color: '#bbf7d0', lineHeight: 1.55 }}><b>זה הקסם:</b> בנינו את הכלל פעם אחת והמחשב חזר עליו. לא צריך AI כדי לבצע כלל קבוע — אבל אפשר לשלב AI בתוך פעולה יצירתית.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.35rem', color: '#fde68a' }}><span>⏰ תזכורות</span><span>📚 שגרת לימוד</span><span>🧹 מטלות</span><span>☁️ גיבוי קבצים</span></div>
            <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button onClick={() => setPhase('watch')} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.2rem', fontWeight: 900, cursor: 'pointer' }}>עכשיו נתקן את המכונה ←</button></div>
          </div>}
        </>
      )}

      {phase === 'watch' && (
        <>
          <p style={{ lineHeight: 1.5, fontSize: '1rem' }}><b>קוד התיבה הוא תמיד בן 4 ספרות.</b> בכל סבב צפו בארבעה הבזקים, החל מהבזק מספר 1, ורשמו את מספר המתג שנדלק בכל צעד.</p>
          <div role="status" aria-live="polite" style={{ textAlign: 'center', minHeight: 28, color: '#fde68a', fontWeight: 900, fontSize: '1.08rem' }}>{sequenceStep < 0 ? 'מוכנים? הסבב מתחיל במספר 1...' : sequenceStep === 0 ? '▶ התחלה — ספרה 1 מתוך 4' : sequenceStep === 3 ? '■ ספרה 4 מתוך 4 — סוף הסבב' : `ספרה ${sequenceStep + 1} מתוך 4`}</div>
          {switchRow}
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => { setCode(''); setErr(false); setPhase('do'); }} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.5rem 1.2rem', fontWeight: 800, cursor: 'pointer' }}>אני מוכן/ה לפתוח את התיבה ←</button>
          </div>
        </>
      )}

      {phase === 'do' && (
        <>
          <p style={{ lineHeight: 1.5, fontSize: '1rem' }}><b>הקלידו בדיוק 4 ספרות:</b> הספרה הראשונה היא המתג שנדלק ליד הכיתוב “התחלה — ספרה 1 מתוך 4”.</p>
          <form onSubmit={checkCode} style={{ textAlign: 'center' }}>
            <div style={{ width: 'min(300px, 100%)', margin: '1rem auto', padding: '1rem', background: 'linear-gradient(#6b4423,#3f2815)', border: '4px solid #d4a017', borderRadius: 12, boxShadow: 'inset 0 0 0 3px #2c1810, 5px 5px 0 #06121f' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: '.35rem' }}>🔐</div>
              <label htmlFor="automation-code" style={{ display: 'block', color: '#fde68a', fontWeight: 800, marginBottom: '.4rem' }}>קוד בן 4 ספרות ({code.length}/4)</label>
              <input
                id="automation-code"
                dir="ltr"
                inputMode="numeric"
                autoComplete="off"
                maxLength={sequence.length}
                value={code}
                onChange={event => { setCode(event.target.value.replace(/[^1-5]/g, '').slice(0, sequence.length)); setErr(false); }}
                aria-describedby={err ? 'automation-error' : undefined}
                style={{ width: 150, padding: '.55rem', textAlign: 'center', letterSpacing: '.65rem', fontSize: '1.35rem', fontWeight: 900, color: '#fef3c7', background: '#140d08', border: `3px solid ${err ? '#f87171' : accent}`, borderRadius: 7 }}
              />
            </div>
            {err && <p id="automation-error" style={{ color: '#fca5a5', fontWeight: 700 }}>הקוד לא פתח את התיבה. צפו שוב ונסו מחדש.</p>}
            <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="submit" disabled={code.length !== sequence.length} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.5rem 1.2rem', fontWeight: 800, cursor: code.length === sequence.length ? 'pointer' : 'not-allowed', opacity: code.length === sequence.length ? 1 : .5 }}>🔓 בדיקת הקוד</button>
              <button type="button" onClick={() => { setCode(''); setErr(false); setPhase('watch'); }} style={{ background: '#1e293b', color: '#eaf6ff', border: `2px solid ${accent}`, borderRadius: 8, padding: '.5rem 1rem', fontWeight: 700, cursor: 'pointer' }}>צפייה נוספת בתבנית</button>
            </div>
          </form>
        </>
      )}

      {phase === 'automate' && (
        <>
          <p style={{ lineHeight: 1.6, fontSize: '1rem', background: '#102a43', border: `2px solid ${accent}`, borderRadius: 8, padding: '.8rem' }}><b style={{ color: accent }}>הכלל שהפעלתם:</b><br />הטריגר התחיל את הרצף, והמכונה ביצעה את הפעולה הקבועה בלי שתזכרו אותה בכל פעם. כך אוטומציה חוסכת זמן במשימות שחוזרות.</p>
          <div style={{ textAlign: 'center' }}>
            <button aria-label="פתיחת תיבת הפרס" onClick={() => setChestOpen(true)} disabled={chestOpen} style={{ background: '#3f2815', border: `4px solid ${accent}`, borderRadius: 12, padding: '1rem', cursor: chestOpen ? 'default' : 'pointer', boxShadow: chestOpen ? `0 0 32px ${accent}` : '5px 5px 0 #06121f' }}>
              <span style={{ display: 'block', width: 96, height: 96, backgroundImage: `url(${ASSETS.itemChest})`, backgroundSize: '400% 100%', backgroundPosition: chestOpen ? '100% 0' : '0 0', imageRendering: 'pixelated' }} />
              <b style={{ color: '#fde68a', fontSize: '1.05rem' }}>{chestOpen ? '✨ התיבה נפתחה!' : 'לחצו לפתיחת הפרס'}</b>
            </button>
          </div>
          {chestOpen && <div style={{ marginTop: '.8rem', padding: '.8rem', textAlign: 'center', background: '#052e16', border: '2px solid #22c55e', borderRadius: 8 }}><img src={ASSETS.automationCharm} alt="קמע אוטומציה מוזהב עם גלגלי שיניים זוהרים" width="150" height="150" style={{ display: 'block', margin: '0 auto .4rem', objectFit: 'contain' }} /><b style={{ color: '#fde68a', fontSize: '1.2rem' }}>קיבלתם: קמע האוטומציה</b><p>המזכרת נשמרת בתרמיל ומזכירה: טריגר מתחיל, פעולה מתבצעת.</p><button onClick={() => { setPhase('done'); onSolved(); }} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.4rem', fontWeight: 900, cursor: 'pointer' }}>לקחת את הפרס ←</button></div>}
        </>
      )}

      {phase === 'done' && (
        <p style={{ color: '#22c55e', fontWeight: 800, textAlign: 'center', fontSize: '1rem' }}>✓ המכונה מבצעת את הרצף אוטומטית!</p>
      )}

      <div style={{ marginTop: '.8rem', textAlign: 'center' }}>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', textDecoration: 'underline', cursor: 'pointer', fontSize: '.8rem' }}>סגירה</button>
      </div>
    </div>
  );
}
