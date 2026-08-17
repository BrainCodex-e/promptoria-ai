import React, { useState, useEffect } from 'react';
import { gameEvents } from '@/game/gameEvents';

// Machine World "System Infestation" quest UI: briefing → tracker → debrief.
// Driven by gameEvents from RegionScene; self-activates only in the machines region.
export default function MachineQuest() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState('enter'); // enter | briefing | active | complete
  const [kills, setKills] = useState(0);

  useEffect(() => {
    const offs = [
      gameEvents.on('machineEnter', () => { setActive(true); setPhase('enter'); setKills(0); }),
      gameEvents.on('machineBriefing', () => setPhase('briefing')),
      gameEvents.on('machineQuestStart', () => setPhase('active')),
      gameEvents.on('machineKill', d => setKills(d.kills)),
      gameEvents.on('machineComplete', () => setPhase('complete')),
      gameEvents.on('machineContinue', () => setPhase('done')),
      gameEvents.on('machineExit', () => { setActive(false); setPhase('enter'); setKills(0); }),
    ];
    return () => offs.forEach(o => o());
  }, []);

  // ESC closes the briefing/debrief and releases the player lock so they never get stuck.
  useEffect(() => {
    const onKey = e => {
      if (e.key !== 'Escape') return;
      if (phase === 'briefing') gameEvents.emit('machineBegin');
      else if (phase === 'complete') gameEvents.emit('machineContinue');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  // Pause the Phaser game while a modal (briefing/debrief) is on screen, so J
  // can't attack behind the modal and the player never feels stuck.
  useEffect(() => {
    gameEvents.emit('requestPause', active && (phase === 'briefing' || phase === 'complete'));
  }, [active, phase]);

  if (!active) return null;

  const overlay = { position: 'absolute', inset: 0, zIndex: 50, display: 'grid', placeItems: 'center', background: 'rgba(8,16,26,0.72)', fontFamily: 'Rubik, Arial, sans-serif', padding: '1rem' };
  const card = { width: 'min(560px, 92vw)', background: 'linear-gradient(#0e1a2a,#14203a)', border: '2px solid #00f2ff', borderRadius: 12, boxShadow: '0 0 24px rgba(0,242,255,0.3), 6px 6px 0 #06121f', padding: '1.2rem 1.4rem', color: '#eaf6ff', textAlign: 'right' };
  const btn = { background: 'linear-gradient(#00f2ff,#0a8aa8)', color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.6rem 1.6rem', fontWeight: 800, fontSize: '1rem', cursor: 'pointer', boxShadow: '0 0 12px rgba(0,242,255,0.5)' };
  const h = { color: '#00f2ff', fontWeight: 800, margin: '.5rem 0 .2rem', fontSize: '1rem' };
  const p = { margin: '.3rem 0', lineHeight: 1.5, fontSize: '.95rem' };
  const tag = { display: 'inline-block', background: '#ff9d00', color: '#1a1208', fontWeight: 800, borderRadius: 4, padding: '0 .4rem', fontSize: '.78rem', marginLeft: '.3rem' };

  if (phase === 'briefing') return (
    <div style={overlay} dir="rtl">
      <div style={card}>
        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: '#ff9d00' }}>⚙ משימה: נגיעות המערכת</div>
        <div style={{ color: '#7fefff', fontWeight: 700, marginBottom: '.5rem' }}>הביסו את הרירבים המושחתים</div>
        <div style={h}><span style={tag}>בעיה</span></div>
        <p style={p}>שלושה רירבים מושחתים חוסמים את המעבר הלאה במסלול.</p>
        <div style={h}><span style={tag}>למה כך?</span></div>
        <p style={p}>הבעיה מוגדרת היטב, מקומית, ובעלת פתרון ישיר. לא דרוש כלי מורכב או מערכת AI.</p>
        <div style={h}><span style={tag}>הגישה הנכונה</span></div>
        <p style={p}>פעולה ישירה ופשוטה: הסירו את שלושת המכשולים בעזרת החרב (J).</p>
        <div style={h}><span style={tag}>לקח</span></div>
        <p style={{ ...p, fontWeight: 700, color: '#fde68a' }}>לא כל בעיה דורשת AI. בחרו בכלי הפשוט ביותר שפותר את הבעיה באמינות.</p>
        <div style={{ textAlign: 'center', marginTop: '.9rem' }}><button style={btn} onClick={() => gameEvents.emit('machineBegin')}>התחילו ←</button></div>
      </div>
    </div>
  );

  if (phase === 'complete') return (
    <div style={overlay} dir="rtl">
      <div style={card}>
        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#22c55e' }}>✓ המשימה הושלמה</div>
        <div style={h}>מה למדנו?</div>
        <p style={p}>זיהיתם בעיה פשוטה ופתרתם אותה בפעולה ישירה ודטרמיניסטית.</p>
        <p style={{ ...p, fontWeight: 700, color: '#fde68a' }}>פתרון טוב אינו שימוש בכלי המתקדם ביותר — אלא בחירת הכלי הנכון לבעיה.</p>
        <div style={{ textAlign: 'center', marginTop: '.9rem' }}><button style={btn} onClick={() => gameEvents.emit('machineContinue')}>המשך ←</button></div>
      </div>
    </div>
  );

  if (phase === 'active') return (
    <div dir="rtl" style={{ position: 'absolute', top: 64, left: '.5rem', zIndex: 22, background: 'linear-gradient(#0e1a2a,#14203a)', border: '2px solid #00f2ff', borderRadius: 10, boxShadow: '0 0 14px rgba(0,242,255,0.3)', padding: '.5rem .8rem', color: '#eaf6ff', fontFamily: 'Rubik, Arial', minWidth: 210 }}>
      <div style={{ color: '#ff9d00', fontWeight: 800, fontSize: '.85rem' }}>⚙ נגיעות המערכת</div>
      <div style={{ color: '#7fefff', fontSize: '.76rem', fontWeight: 700 }}>הביסו את הרירבים המושחתים</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '.4rem', marginTop: '.35rem' }}>
        <div style={{ flex: 1, height: 10, background: '#06121f', border: '1px solid #00f2ff', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${(kills / 3) * 100}%`, background: 'linear-gradient(#00f2ff,#0a8aa8)' }} />
        </div>
        <span style={{ fontWeight: 800, color: '#fde68a', fontSize: '.8rem' }}>{kills}/3</span>
      </div>
    </div>
  );

  return null;
}