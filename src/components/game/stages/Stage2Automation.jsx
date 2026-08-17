import React, { useState, useEffect, useRef } from 'react';

// Stage 2 — Automation. The player observes a repeating switch sequence,
// performs it once manually, then activates the Automation Module so the
// machine runs the sequence by itself. Teaches: repetitive rule-based work
// should be automated.
const SEQ = [0, 1, 2, 3];
const COLORS = ['#facc15', '#38bdf8', '#f472b6', '#a78bfa'];

export default function Stage2Automation({ accent, onSolved, onClose }) {
  const [phase, setPhase] = useState('watch'); // watch | do | automate | done
  const [lit, setLit] = useState(-1);
  const [pressed, setPressed] = useState([]);
  const [err, setErr] = useState(false);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Play the repeating sequence on a loop while in "watch".
  useEffect(() => {
    if (phase !== 'watch') return;
    let i = 0;
    const tick = () => {
      setLit(SEQ[i % SEQ.length]);
      timers.current.push(setTimeout(() => setLit(-1), 450));
      i++;
      timers.current.push(setTimeout(tick, 800));
    };
    timers.current.push(setTimeout(tick, 400));
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, [phase]);

  const clickSwitch = (idx) => {
    if (phase !== 'do') return;
    const next = [...pressed, idx];
    if (next[next.length - 1] !== SEQ[next.length - 1]) {
      setErr(true);
      setPressed([]);
      timers.current.push(setTimeout(() => setErr(false), 600));
      return;
    }
    setPressed(next);
    if (next.length === SEQ.length) {
      setPhase('automate');
    }
  };

  const switchBtn = (idx) => {
    const isLit = lit === idx;
    const isPressed = pressed.includes(idx);
    return (
      <button
        key={idx}
        onClick={() => clickSwitch(idx)}
        disabled={phase !== 'do'}
        style={{
          width: 64, height: 84, borderRadius: 10, border: `3px solid ${accent}`,
          background: isLit ? COLORS[idx] : (isPressed ? COLORS[idx] + '99' : '#0e1a2a'),
          boxShadow: isLit ? `0 0 18px ${COLORS[idx]}` : 'none',
          cursor: phase === 'do' ? 'pointer' : 'default',
          transition: 'background .1s, box-shadow .1s', color: '#06121f', fontWeight: 800, fontSize: '.9rem',
        }}
      >{idx + 1}</button>
    );
  };

  return (
    <div dir="rtl" style={{ fontFamily: 'Rubik, Arial', color: '#eaf6ff' }}>
      <div style={{ fontSize: '1.2rem', fontWeight: 900, color: accent, marginBottom: '.3rem' }}>🔄 אוטומציה</div>

      {phase === 'watch' && (
        <>
          <p style={{ lineHeight: 1.5, fontSize: '.92rem' }}>המכונה מבצעת את אותה סדרת מתגים שוב ושוב. צפו בתבנית החוזרת.</p>
          <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', margin: '1rem 0' }}>{SEQ.map(switchBtn)}</div>
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => setPhase('do')} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.5rem 1.2rem', fontWeight: 800, cursor: 'pointer' }}>הבנתי — אבצע ידנית ←</button>
          </div>
        </>
      )}

      {phase === 'do' && (
        <>
          <p style={{ lineHeight: 1.5, fontSize: '.92rem' }}>הפעילו את המתגים באותו סדר: <b style={{ color: accent }}>1 → 2 → 3 → 4</b>. בצעו את הרצף פעם אחת.</p>
          <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', margin: '1rem 0' }}>{SEQ.map(switchBtn)}</div>
          {err && <p style={{ color: '#fca5a5', fontWeight: 700, textAlign: 'center' }}>סדר שגוי — נסו שוב.</p>}
          <p style={{ fontSize: '.8rem', color: '#94a3b8', textAlign: 'center' }}>הושלמו: {pressed.length}/4</p>
        </>
      )}

      {phase === 'automate' && (
        <>
          <p style={{ lineHeight: 1.5, fontSize: '.92rem' }}>ביצעתם את הרצף ידנית. עכשיו המשימה ברורה וחוזרנית — הפעילו את <b style={{ color: accent }}>מודול האוטומציה</b> כדי שהמכונה תריץ אותו לבד.</p>
          <div style={{ display: 'flex', gap: '.6rem', justifyContent: 'center', margin: '1rem 0' }}>{SEQ.map(switchBtn)}</div>
          <div style={{ textAlign: 'center' }}>
            <button onClick={() => { setPhase('done'); setTimeout(onSolved, 500); }} style={{ background: accent, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.4rem', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: `0 0 14px ${accent}99` }}>⚡ הפעילו מודול אוטומציה</button>
          </div>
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