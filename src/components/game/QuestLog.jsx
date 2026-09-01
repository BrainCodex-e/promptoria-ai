import React from 'react';
import { useGame } from './GameProvider';
import { FINAL_BOSS, STAGES, bossStatus, stageStatus } from '@/lib/stages';
import { WG_EDU_QUESTS, currentEduQuest, currentEduStep, objectiveStatus, objectiveMet } from '@/lib/curriculum';
import { Lock, BookOpen } from 'lucide-react';

// Quest log — shows the 6-stage progression as the primary quest line, the
// Whispering Grove educational chain (if started), and learned concepts.
export default function QuestLog({ onClose, onOpenJournal }) {
  const game = useGame();
  const completed = game.player.completed || [];
  const edu = game.player.edu || { questIndex: -1, stepIndex: 0, progress: {} };
  const quest = currentEduQuest(edu);
  const step = currentEduStep(edu);
  const eduStarted = edu.questIndex >= 0;
  const allStagesDone = STAGES.every(s => completed.includes(s.id));
  const finalStatus = bossStatus(completed, game.player.bossDone);

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel questlog-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">יומן משימות</h2>

        <h3 style={{ marginTop: '.4rem', color: '#4c1d95' }}>שלבי המסע</h3>
        <div className="wg-chain">
          <b className="wg-chain-title">⚙ מכונת הלמידה — שישה שלבי התקדמות</b>
          {STAGES.map((s, i) => {
            const st = stageStatus(completed, s.id);
            const isCurrent = st === 'available';
            const isDone = st === 'completed';
            return (
              <div key={s.id} className={'wg-chain-row' + (isCurrent ? ' current' : isDone ? ' done' : ' locked')}>
                <b>{isDone ? '✓' : isCurrent ? '▶' : '🔒'} שלב {i + 1} — {s.title} ({s.subtitle})</b>
                <div style={{ fontSize: '.78rem', color: '#4c1d95' }}>{s.brief[0].text}</div>
                {isCurrent && (
                  <div className="wg-dialog-stage" style={{ marginTop: '.3rem' }}>
                    {s.hint}
                  </div>
                )}
              </div>
            );
          })}
          {allStagesDone && !game.player.bossDone && (
            <div className="wg-return" style={{ background: '#dcfce7', color: '#166534', border: '1px solid #166534' }}>
              ✓ כל ששת השלבים הושלמו — שער הבוס פתוח!
            </div>
          )}
          <div className={'wg-chain-row' + (finalStatus === 'available' ? ' current' : finalStatus === 'completed' ? ' done' : ' locked')}>
            <b>{finalStatus === 'completed' ? '✓' : finalStatus === 'available' ? '▶' : '🔒'} אתגר סופי — {FINAL_BOSS.title} ({FINAL_BOSS.subtitle})</b>
            <div style={{ fontSize: '.78rem', color: '#4c1d95' }}>{FINAL_BOSS.brief[0].text}</div>
            {finalStatus === 'available' && <div className="wg-dialog-stage" style={{ marginTop: '.3rem' }}>גשו לשער הגדול במרכז ולחצו ↑ כדי להיכנס לקרב.</div>}
          </div>
          {game.player.bossDone && <div className="wg-return" style={{ background: '#dcfce7', color: '#166534', border: '1px solid #166534' }}>🏆 כל המסע הושלם!</div>}
        </div>

        {eduStarted && (
          <div className="wg-chain" style={{ marginTop: '.8rem' }}>
            <b className="wg-chain-title">🌲 שרשרת יער הלחישות — למידה אקדמית</b>
            {WG_EDU_QUESTS.map(q => {
              const isCurrent = quest && edu.questIndex === q.id - 1;
              const isDone = edu.questIndex > q.id - 1;
              return (
                <div key={q.id} className={'wg-chain-row' + (isCurrent ? ' current' : isDone ? ' done' : ' locked')}>
                  <b>{isDone ? '✓' : isCurrent ? '▶' : '🔒'} משימה {q.id} — {q.title}</b>
                  <div style={{ fontSize: '.78rem', color: '#4c1d95' }}>{q.summary}</div>
                  {isCurrent && step && (
                    <div className="wg-dialog-stage" style={{ marginTop: '.3rem' }}>
                      שלב נוכחי: {step.type === 'gameplay' ? 'משימת שטח — ' + (objectiveStatus(step.objective, edu.progress).text) : step.type === 'turnin' ? 'חזרה לדאטה לסיום המשימה' : 'שיחה או שאלה אצל דאטה'}
                      {step.type === 'gameplay' && objectiveMet(step.objective, edu.progress) ? ' ✓ חזרו לדאטה' : ''}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <button className="pixel-button" style={{ marginTop: '.8rem', display: 'inline-flex', alignItems: 'center', gap: '.4rem' }} onClick={onOpenJournal || (() => {})}>
          <BookOpen size={16} /> פתח יומן לקחים
        </button>

        <h3 style={{ marginTop: '1rem', color: '#4c1d95' }}>לקחים שנפתחו</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem' }}>
          {STAGES.map(stage => {
            const open = completed.includes(stage.id);
            return <span key={stage.id} style={{ fontSize: '.72rem', fontWeight: 700, padding: '.2rem .5rem', borderRadius: '6px', border: '2px solid #6d28d9', color: open ? '#14532d' : '#4c1d95', background: open ? '#dcfce7' : '#e0e7ff' }}>{open ? `${stage.emoji} ${stage.title}` : <><Lock size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> נעול</>}</span>;
          })}
          {game.player.bossDone && <span style={{ fontSize: '.72rem', fontWeight: 700, padding: '.2rem .5rem', borderRadius: '6px', border: '2px solid #6d28d9', color: '#14532d', background: '#dcfce7' }}>🦉 אימות עובדות</span>}
        </div>
      </div>
    </div>
  );
}
