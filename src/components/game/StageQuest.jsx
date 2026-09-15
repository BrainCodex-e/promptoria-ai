import React, { useState, useEffect } from 'react';
import { gameEvents } from '@/game/gameEvents';
import { FINAL_BOSS, STAGES, STAGE1_FACT_ITEMS, STAGE5_REVIEW, hexFromInt, isStage1QuizAnswerCorrect, isStage5ReviewAnswerCorrect, pickStage1Questions, shuffleStage5Review } from '@/lib/stages';
import Stage2Automation from './stages/Stage2Automation';
import Stage3Search from './stages/Stage3Search';
import Stage4Reasoning from './stages/Stage4Reasoning';

// Unified mission controller for all 4 stages. Reuses the freeze-safe
// mission flow already wired in Home (missionBriefing → missionStart →
// machineReady → machineComplete → machineContinue → machineExit).
// Stage 1 is combat (kill tracker); stages 2-4 open a puzzle at a console.
const overlay = { position: 'absolute', inset: 0, zIndex: 50, display: 'grid', placeItems: 'center', background: 'rgba(8,16,26,0.9)', fontFamily: 'Rubik, Arial, sans-serif', padding: '1rem' };
const card = (accent) => ({ width: 'min(680px, 94vw)', maxHeight: '90vh', overflow: 'auto', background: 'linear-gradient(#0e1a2a,#14203a)', border: `3px solid ${accent}`, borderRadius: 12, boxShadow: `0 0 24px ${accent}55, 6px 6px 0 #06121f`, padding: '1.5rem 1.7rem', color: '#eaf6ff', textAlign: 'right' });
const btn = (accent) => ({ background: `linear-gradient(${accent},${accent}aa)`, color: '#06121f', border: '2px solid #eaf6ff', borderRadius: 8, padding: '.75rem 1.8rem', fontWeight: 800, fontSize: '1.08rem', cursor: 'pointer' });
const h = { color: '#7fefff', fontWeight: 800, margin: '.65rem 0 .2rem', fontSize: '1.08rem' };
const p = { margin: '.35rem 0', lineHeight: 1.6, fontSize: '1.04rem' };
const tag = (accent) => ({ display: 'inline-block', background: accent, color: '#1a1208', fontWeight: 800, borderRadius: 4, padding: '0 .4rem', fontSize: '.78rem', marginLeft: '.3rem' });

const trackerBase = (accent) => ({ position: 'absolute', top: 105, left: '.65rem', zIndex: 22, pointerEvents: 'none', background: 'linear-gradient(#0e1a2a,#14203a)', border: `3px solid ${accent}`, borderRadius: 10, boxShadow: `0 0 14px ${accent}55`, padding: '.85rem 1.1rem', color: '#eaf6ff', fontFamily: 'Rubik, Arial', width: 'min(340px, calc(100vw - 1.3rem))' });
const STAGE5_LESSONS = [
  { ai: 'מנתח את הסימנים ומציע נתיב.', human: 'בודקים את האבנים בזמן שעוברים.', why: 'הצעה של AI היא התחלה — לא הוכחה.' },
  { ai: 'מזהה סדר אפשרי למתגים.', human: 'מנסים את הסדר ורואים אם השער נפתח.', why: 'בדיקה אמיתית מגלה אם ההצעה עובדת.' },
  { ai: 'לא יכול לבצע את המשימה במקומכם.', human: 'מחליטים ופועלים כדי לעבור את השומר.', why: 'האדם נשאר אחראי לפעולה ולתוצאה.' },
  { ai: 'מסמן איזו יציאה עשויה להתאים.', human: 'מפעילים את הגשר ומוודאים שהיציאה בטוחה.', why: 'לפני שממשיכים, מאמתים בעולם האמיתי.' },
];

export default function StageQuest() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | briefing | active | complete
  const [stageId, setStageId] = useState(null);
  const [kills, setKills] = useState(0);
  const [facts, setFacts] = useState([]);
  const [quizReady, setQuizReady] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswer, setQuizAnswer] = useState(null);
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [stage3Fragments, setStage3Fragments] = useState([]);
  const [stage5Progress, setStage5Progress] = useState({ step: 0, message: '', instruction: '' });
  const [stage5Questions, setStage5Questions] = useState(STAGE5_REVIEW);
  const [stage5Review, setStage5Review] = useState(null);
  const [stage5Answer, setStage5Answer] = useState(null);
  const [stage6Progress, setStage6Progress] = useState({ completed: 0, message: '' });
  const [bossClaim, setBossClaim] = useState(null);
  const [bossHealth, setBossHealth] = useState({ current: 9, max: 9, phase: 1 });
  const [defeat, setDefeat] = useState(null);

  useEffect(() => {
    const offs = [
      gameEvents.on('missionBriefing', d => { setActive(true); setStageId(d.stageId); setPhase('briefing'); setKills(0); setFacts([]); setStage3Fragments([]); setQuizReady(false); setQuizQuestions([]); setQuizIndex(0); setQuizAnswer(null); setStage5Progress({ step: 0, message: '', instruction: '' }); setStage5Questions(d.stageId === 'stage5' ? shuffleStage5Review() : STAGE5_REVIEW); setStage5Review(null); setStage5Answer(null); setStage6Progress({ completed: 0, message: '' }); setDefeat(null); setPuzzleOpen(false); }),
      gameEvents.on('machineReady', () => setPhase('active')),
      gameEvents.on('machineKill', d => setKills(d.kills)),
      gameEvents.on('machineFactCollected', d => setFacts(current => [...current, d.item])),
      gameEvents.on('stage3FragmentCollected', d => setStage3Fragments(current => current.some(item => item.id === d.item.id) ? current : [...current, d.item])),
      gameEvents.on('stage5Progress', setStage5Progress),
      gameEvents.on('stage5Review', () => { setStage5Review(0); setStage5Answer(null); }),
      gameEvents.on('stage6Progress', setStage6Progress),
      gameEvents.on('bossClaim', setBossClaim),
      gameEvents.on('bossHealth', setBossHealth),
      gameEvents.on('bossInstructions', () => { setActive(true); setStageId('boss'); setBossClaim(null); setBossHealth({ current: 9, max: 9, phase: 1 }); setPhase('bossIntro'); }),
      gameEvents.on('bossComplete', () => setPhase('complete')),
      gameEvents.on('stage1QuizReady', () => { setQuizQuestions(pickStage1Questions()); setQuizIndex(0); setQuizAnswer(null); setQuizReady(true); }),
      gameEvents.on('stageConsole', d => {
        if (!d?.stageId || d.stageId === 'stage1') return;
        setActive(true);
        setStageId(d.stageId);
        setPhase('active');
        setPuzzleOpen(true);
      }),
      gameEvents.on('stageConsoleClose', () => setPuzzleOpen(false)),
      gameEvents.on('roomDefeated', setDefeat),
      gameEvents.on('machineReady', () => setDefeat(null)),
      gameEvents.on('machineComplete', () => { setPuzzleOpen(false); setPhase('complete'); }),
      gameEvents.on('machineExit', () => { setActive(false); setPhase('idle'); setStageId(null); setKills(0); setFacts([]); setStage3Fragments([]); setQuizReady(false); setQuizQuestions([]); setQuizIndex(0); setQuizAnswer(null); setStage5Progress({ step: 0, message: '', instruction: '' }); setStage5Review(null); setStage5Answer(null); setStage6Progress({ completed: 0, message: '' }); setBossClaim(null); setBossHealth({ current: 9, max: 9, phase: 1 }); setDefeat(null); setPuzzleOpen(false); }),
    ];
    return () => offs.forEach(o => o());
  }, []);

  if (!active || !stageId) return null;
  const stage = STAGES.find(s => s.id === stageId) || (stageId === 'boss' ? FINAL_BOSS : null);
  if (!stage) return null;
  const accent = hexFromInt(stage.color);

  if (defeat) return <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true"><div style={card(accent)}>
    <div style={{ fontSize: '1.55rem', fontWeight: 900, color: '#fb7185' }}>💔 נסו שוב</div>
    <p style={p}>החדר מתחיל מחדש. אפשר לנסות כמה פעמים שרוצים.</p>
    {defeat.assistAvailable && <p style={{ ...p, color: '#fde68a' }}>רוצים עזרה? מצב סיוע נותן 5 לבבות ומאט את המלכודות.</p>}
    <div style={{ display: 'flex', gap: '.7rem', justifyContent: 'center', flexWrap: 'wrap' }}>
      <button style={btn(accent)} onClick={() => gameEvents.emit('roomRetry', { stageId, assisted: false })}>↻ ניסיון נוסף</button>
      {defeat.assistAvailable && <button style={btn('#86efac')} onClick={() => gameEvents.emit('roomRetry', { stageId, assisted: true })}>♥ מצב סיוע</button>}
    </div>
  </div></div>;

  if (phase === 'briefing') return (
    <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true">
      <div style={card(accent)}>
        <div style={{ fontSize: '1.7rem', fontWeight: 900, color: accent }}>{stage.emoji} {stage.title}</div>
        <div style={{ color: '#7fefff', fontWeight: 700, marginBottom: '.5rem' }}>{stage.subtitle}</div>
        <p style={{ ...p, padding: '.7rem', background: '#06121f', border: `2px solid ${accent}`, borderRadius: 8 }}><b style={{ color: '#fde68a' }}>כלל שיעזור לכם לפתור:</b><br />{stage.rule}</p>
        {(stageId === 'boss' ? [{ tag: 'שער הבוס', text: 'היכנסו לזירה. הקרב יישאר מושהה עד שתקראו את ההוראות ותלחצו להתחלה.' }] : stage.brief).map((b, i) => (
          <div key={i}>
            <div style={h}><span style={tag(accent)}>{b.tag}</span></div>
            <p style={p}>{b.text}</p>
          </div>
        ))}
        <div style={{ textAlign: 'center', marginTop: '.9rem' }}>
          <button style={btn(accent)} onClick={() => { setPhase('idle'); gameEvents.emit('missionStart', { stageId }); }}>{stageId === 'boss' ? 'היכנסו לזירה ←' : 'התחילו משימה ←'}</button>
        </div>
      </div>
    </div>
  );

  if (phase === 'bossIntro') return (
    <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true"><div style={card(accent)}>
      <div style={{ fontSize: '1.7rem', fontWeight: 900, color: accent }}>🦉 רגע לפני הקרב</div>
      <p style={p}>הקרב יתחיל רק כשתלחצו על הכפתור. זה מה שצריך לעשות:</p>
      <p style={{ ...p, padding: '.7rem', background: '#06121f', borderRadius: 8 }}><b style={{ color: '#fde68a' }}>כלל הבדיקה:</b> {stage.rule}</p>
      {stage.brief.map((item, index) => <p key={index} style={p}><b style={{ color: '#fde68a' }}>{item.tag}:</b> {item.text}</p>)}
      <div style={{ textAlign: 'center', marginTop: '.9rem' }}><button style={btn(accent)} onClick={() => { setPhase('active'); gameEvents.emit('bossStart'); }}>הבנתי — מתחילים! ←</button></div>
    </div></div>
  );

  if (phase === 'active' && stageId === 'boss' && bossClaim?.awaitingReady) return (
    <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true"><div style={card(accent)}>
      <div style={{ fontSize: '1.55rem', fontWeight: 900, color: accent }}>🔎 סבב {bossHealth.phase}: קוראים לפני שנלחמים</div>
      <p style={p}>אין ירי בזמן הקריאה. קראו את הטענה ואת שלושת המקורות, החליטו איזה מקור אמין, ורק אז התחילו.</p>
      <div style={{ margin: '.7rem 0', color: '#fff', fontWeight: 900, fontSize: '1.15rem', textAlign: 'center' }}>{bossClaim.claim}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '.55rem', direction: 'ltr' }}>{bossClaim.sources.map((source, index) => <div dir="rtl" key={`${bossHealth.phase}-${index}`} style={{ padding: '.65rem', border: '2px solid #7dd3fc', borderRadius: 7, background: '#06121f', textAlign: 'center' }}><b style={{ color: '#fde68a' }}>אפשרות {index + 1}</b><br />{source.text}</div>)}</div>
      <div style={{ textAlign: 'center', marginTop: '.9rem' }}><button autoFocus style={btn(accent)} onClick={() => gameEvents.emit('bossRoundReady')}>קראתי — מתחילים את הסיבוב ←</button></div>
    </div></div>
  );

  if (phase === 'complete') return (
    <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true">
      <div style={card(accent)}>
        <div style={{ fontSize: '1.5rem', fontWeight: 900, color: '#22c55e' }}>{stageId === 'boss' ? '🏆 כל הכבוד! סיימתם את ההרפתקה' : '✓ המשימה הושלמה'}</div>
        {stageId === 'boss' && <p style={{ ...p, fontSize: '1.2rem', fontWeight: 800, color: '#fde68a' }}>במשחק הזה גיליתם איך AI לומד מדוגמאות, איך הוא יכול לעזור ומתי צריך לבדוק אותו. המשיכו לשאול, לחקור וליצור — עכשיו יש לכם כלים להשתמש ב־AI בצורה חכמה ואחראית!</p>}
        <div style={h}>מה למדנו?</div>
        {stage.recap.map((r, i) => <p key={i} style={{ ...p, fontWeight: i === stage.recap.length - 1 ? 700 : 400, color: i === stage.recap.length - 1 ? '#fde68a' : '#eaf6ff' }}>{r}</p>)}
        <div style={{ textAlign: 'center', marginTop: '.9rem' }}>
          <button autoFocus style={btn(accent)} onClick={() => gameEvents.emit('machineContinue')}>{stageId === 'boss' ? 'חזרה לכפר — אפשר לשחק שוב ↻' : 'המשך ←'}</button>
        </div>
      </div>
    </div>
  );

  if (phase === 'active') {
    if (stageId === 'boss') return (
      <div dir="rtl" style={{ ...trackerBase(accent), top: 110, left: '50%', transform: 'translateX(-50%)', width: 'min(760px, calc(100vw - 2rem))', minWidth: 0, padding: '.7rem 1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', color: accent, fontWeight: 900, fontSize: '1.05rem' }}>
          <span>{stage.emoji} סבב {bossHealth.phase}/3</span>
          <span>חיי הבוס: {bossHealth.current}/{bossHealth.max}</span>
        </div>
        {bossClaim && <>
          <div style={{ margin: '.45rem 0', color: '#fff', fontWeight: 900, fontSize: '1.12rem', textAlign: 'center' }}>{bossClaim.claim}</div>
          {bossClaim.shielded && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '.45rem', direction: 'ltr' }}>{bossClaim.sources.map((source, index) => <div dir="rtl" key={`${bossHealth.phase}-${index}`} style={{ padding: '.45rem', border: '2px solid #7dd3fc', borderRadius: 7, background: '#06121f', textAlign: 'center', fontSize: '.92rem' }}><b style={{ color: '#fde68a' }}>אפשרות {index + 1}</b><br />{source.text}</div>)}</div>}
          {!bossClaim.shielded && <div style={{ margin: '.5rem 0', padding: '.55rem', background: '#052e16', borderRadius: 8, color: '#bbf7d0', fontWeight: 800 }}>מסקנת הבדיקה: {bossClaim.verdict}</div>}
          {bossClaim.feedback && <div style={{ marginTop: '.4rem', color: bossClaim.shielded ? '#fbcfe8' : '#86efac', fontWeight: 800, textAlign: 'center' }}>{bossClaim.feedback}</div>}
        </>}
        <div style={{ marginTop: '.4rem', color: '#7fefff', fontWeight: 700, textAlign: 'center' }}>{bossClaim?.shielded ? 'עמדו ליד האפשרות ולחצו E · קפצו מעל עין נמוכה · לחצו ↓ מתחת לעין גבוהה' : 'המגן נשבר: לכו לבוס ולחצו J או S שלוש פעמים'}</div>
      </div>
    );
    // Stage 1 — combat tracker.
    if (stageId === 'stage1') {
      const question = quizQuestions[quizIndex];
      const correct = isStage1QuizAnswerCorrect(question, quizAnswer);
      const lastQuestion = quizIndex === quizQuestions.length - 1;
      return (
      quizReady ? <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true"><div style={card(accent)}>
        <div style={{ fontSize: '1.55rem', fontWeight: 900, color: accent }}>🎒 בודקים מה אספנו</div>
        <p style={p}>חמשת פריטי המידע נשמרו בתרמיל. ענו נכון על שלוש שאלות שונות כדי לסיים.</p>
        <details style={{ background: '#102a43', border: `2px solid ${accent}`, borderRadius: 8, padding: '.55rem .7rem', marginBottom: '.7rem' }}><summary style={{ cursor: 'pointer', fontWeight: 800 }}>🎒 פתיחת כיס המידע בתרמיל</summary><div style={{ display: 'grid', gap: '.35rem', marginTop: '.5rem' }}>{facts.map(item => <div key={item.id}><b style={{ color: '#67e8f9' }}>{item.name}:</b> {item.fact}</div>)}</div></details>
        <div style={{ color: '#fde68a', fontWeight: 800 }}>שאלה {quizIndex + 1} מתוך {quizQuestions.length}</div>
        {question && <div style={{ background: '#06121f', border: `2px solid ${accent}`, borderRadius: 8, padding: '.8rem', margin: '.8rem 0' }}>
          <b style={{ fontSize: '1.1rem' }}>{question.question}</b>
          <div className="answer-menu" aria-label="אפשרויות תשובה — השתמשו בחצים למעלה ולמטה וב־Enter" style={{ display: 'grid', gap: '.55rem', marginTop: '.7rem' }}>
            {question.options.map(option => {
              const selected = quizAnswer === option;
              return <button key={option} onClick={() => setQuizAnswer(option)} style={{ textAlign: 'right', padding: '.75rem', borderRadius: 8, border: `2px solid ${selected ? (correct ? '#22c55e' : '#f87171') : accent}`, background: selected ? (correct ? '#052e16' : '#3b0a0a') : '#14203a', color: '#eaf6ff', fontSize: '1rem', fontWeight: 800, cursor: 'pointer' }}>{option}</button>;
            })}
          </div>
        </div>}
        {quizAnswer && !correct && <p style={{ color: '#fca5a5', fontWeight: 800 }}>עוד לא. בדקו את פריטי המידע בתרמיל ונסו שוב.</p>}
        {correct && <div style={{ background: '#052e16', border: '2px solid #22c55e', borderRadius: 8, padding: '.8rem' }}><b style={{ color: '#86efac' }}>✓ נכון!</b><div style={{ textAlign: 'center', marginTop: '.7rem' }}><button autoFocus style={btn(accent)} onClick={() => { if (lastQuestion) { setQuizReady(false); setQuizAnswer(null); gameEvents.emit('machineComplete', { stageId }); } else { setQuizIndex(index => index + 1); setQuizAnswer(null); } }}>{lastQuestion ? 'סיום המשימה ←' : 'לשאלה הבאה ←'}</button></div></div>}
      </div></div> :
        <div dir="rtl" style={trackerBase(accent)}>
          <div style={{ color: accent, fontWeight: 800, fontSize: '1rem' }}>{stage.emoji} {stage.title}</div>
          <div style={{ color: '#7fefff', fontSize: '.9rem', fontWeight: 700 }}>{stage.hint}</div>
          <div style={{ marginTop: '.35rem', color: '#fde68a', fontSize: '.86rem', fontWeight: 700 }}>{stage.rule}</div>
          <div style={{ marginTop: '.4rem', fontSize: '.9rem' }}>⚔ יצורים הובסו: <b>{kills}/{STAGE1_FACT_ITEMS.length}</b></div>
          <div style={{ fontSize: '.9rem' }}>🎒 פריטים בתרמיל: <b>{facts.length}/{STAGE1_FACT_ITEMS.length}</b></div>
          {facts.length > 0 && <div style={{ marginTop: '.45rem', padding: '.5rem', border: '1px solid #22c55e', borderRadius: 6, color: '#bbf7d0', maxWidth: 340 }}><b>💎 {facts[facts.length - 1].name}</b><br />{facts[facts.length - 1].fact}</div>}
        </div>
    );
    }
    if (stageId === 'stage5' && stage5Review !== null) {
      const question = stage5Questions[stage5Review];
      const correct = isStage5ReviewAnswerCorrect(question, stage5Answer);
      return <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true"><div style={card(accent)}>
        <div style={{ fontSize: '1.55rem', fontWeight: 900, color: accent }}>🤝 מי עשה מה?</div>
        <p style={p}>שאלה {stage5Review + 1} מתוך {STAGE5_REVIEW.length}</p>
        <div style={{ fontSize: '1.15rem', fontWeight: 800, margin: '.8rem 0' }}>{question.question}</div>
        <div style={{ color: '#a5f3fc', marginBottom: '.55rem', fontWeight: 700 }}>⌨ השתמשו בחצים ↑↓ וב־Enter לבחירה</div>
        <div className="answer-menu" aria-label="אפשרויות תשובה" style={{ display: 'grid', gap: '.55rem' }}>{question.options.map(option => <button key={option} disabled={correct} onClick={() => setStage5Answer(option)} style={{ ...btn(stage5Answer === option ? (correct ? '#22c55e' : '#f87171') : accent), textAlign: 'right' }}>{option}</button>)}</div>
        {stage5Answer && <p style={{ ...p, color: correct ? '#86efac' : '#fca5a5', fontWeight: 800 }}>{correct ? `✓ ${question.explanation}` : 'עוד לא. חשבו מי ניתח והציע, ומי בדק וביצע.'}</p>}
        {correct && <div style={{ textAlign: 'center', marginTop: '.7rem' }}><button autoFocus style={btn(accent)} onClick={() => { if (stage5Review === STAGE5_REVIEW.length - 1) { setStage5Review(null); setStage5Answer(null); gameEvents.emit('machineComplete', { stageId }); } else { setStage5Review(index => index + 1); setStage5Answer(null); } }}>{stage5Review === STAGE5_REVIEW.length - 1 ? 'סיום המשימה ←' : 'לשאלה הבאה ←'}</button></div>}
      </div></div>;
    }
    if (stageId === 'stage5') return (
      <div dir="rtl" style={trackerBase(accent)}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '.5rem', color: accent, fontWeight: 800, fontSize: '1rem' }}><span>{stage.emoji} {stage.title}</span><span>שלב {Math.min(stage5Progress.step + 1, 4)}/4</span></div>
        <div style={{ marginTop: '.45rem', padding: '.55rem', background: '#083344', border: `2px solid ${accent}`, borderRadius: 7 }}>
          <b style={{ color: '#fde68a' }}>🎯 מה עושים עכשיו?</b>
          <div style={{ marginTop: '.2rem', color: '#fff', fontWeight: 800, lineHeight: 1.45 }}>{stage5Progress.instruction || 'לכו ימינה אל מסוף הסריקה ולחצו E.'}</div>
        </div>
        <div style={{ marginTop: '.4rem', color: '#a5f3fc', fontSize: '.9rem', fontWeight: 700 }}>{stage5Progress.message || stage.hint}</div>
        <div style={{ marginTop: '.55rem', padding: '.55rem', background: '#06121f', borderRadius: 7, fontSize: '.88rem', lineHeight: 1.45 }}>
          <div><b style={{ color: '#67e8f9' }}>🤖 תפקיד ה־AI:</b> {STAGE5_LESSONS[Math.min(stage5Progress.step, 3)].ai}</div>
          <div><b style={{ color: '#fde68a' }}>🧑 התפקיד שלכם:</b> {STAGE5_LESSONS[Math.min(stage5Progress.step, 3)].human}</div>
          <div><b style={{ color: '#86efac' }}>💡 מה לומדים:</b> {STAGE5_LESSONS[Math.min(stage5Progress.step, 3)].why}</div>
        </div>
      </div>
    );
    if (stageId === 'stage6') return (
      <div dir="rtl" style={trackerBase(accent)}>
        <div style={{ color: accent, fontWeight: 800, fontSize: '1rem' }}>{stage.emoji} {stage.title}</div>
        <div style={{ color: '#7fefff', fontSize: '.95rem', fontWeight: 700 }}>{stage6Progress.message || stage.hint}</div>
        <div style={{ marginTop: '.35rem', color: '#fde68a', fontSize: '.86rem', fontWeight: 700 }}>{stage.rule}</div>
        <div style={{ marginTop: '.5rem', fontSize: '.9rem' }}>💎 מוינו נכון: <b>{stage6Progress.completed}/6</b></div>
      </div>
    );
    // Stages 2-4 — puzzle open at the console.
    if (puzzleOpen) {
      const puzzleProps = { accent, onSolved: () => { setPuzzleOpen(false); setPhase('complete'); gameEvents.emit('machineComplete', { stageId }); }, onClose: () => { setPuzzleOpen(false); gameEvents.emit('stageConsoleClose'); } };
      const puzzle = stageId === 'stage2' ? <Stage2Automation {...puzzleProps} /> : stageId === 'stage3' ? <Stage3Search {...puzzleProps} fragments={stage3Fragments} /> : <Stage4Reasoning {...puzzleProps} />;
      return (
        <div className="stage-dialog" style={overlay} dir="rtl" role="dialog" aria-modal="true">
          <div style={{ ...card(accent), width: 'min(640px, 94vw)' }}>
            <div style={{ marginBottom: '.75rem', padding: '.65rem', background: '#06121f', border: `2px solid ${accent}`, borderRadius: 8, color: '#fde68a', fontWeight: 800 }}>{stage.rule}</div>
            {puzzle}
          </div>
        </div>
      );
    }
    // Hint: walk to the console and press E.
    return (
      <div dir="rtl" style={trackerBase(accent)}>
        <div style={{ color: accent, fontWeight: 800, fontSize: '1rem' }}>{stage.emoji} {stage.title}</div>
        <div style={{ color: '#7fefff', fontSize: '.9rem', fontWeight: 700 }}>{stage.hint}</div>
        <div style={{ marginTop: '.35rem', color: '#fde68a', fontSize: '.86rem', fontWeight: 700 }}>{stage.rule}</div>
        {stageId === 'stage3' && <div style={{ marginTop: '.4rem', fontSize: '.95rem' }}>🔑 חלקי RAG: <b>{stage3Fragments.length}/3</b>{stage3Fragments.length > 0 && <div style={{ color: '#bbf7d0', marginTop: '.3rem' }}>{stage3Fragments.at(-1).title}: {stage3Fragments.at(-1).text}</div>}</div>}
      </div>
    );
  }

  return null;
}
