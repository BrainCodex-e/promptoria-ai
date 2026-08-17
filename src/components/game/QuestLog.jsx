import React from 'react';
import { useGame } from './GameProvider';
import { STAGES, stageStatus } from '@/lib/stages';
import { WG_EDU_QUESTS, CONCEPTS, CONCEPT_ORDER, currentEduQuest, currentEduStep, objectiveStatus, objectiveMet, KNOWLEDGE_LABEL } from '@/lib/curriculum';
import { Lock, BookOpen } from 'lucide-react';

// Quest log — shows the 4-stage progression as the primary quest line, the
// Whispering Grove educational chain (if started), and learned concepts.
export default function QuestLog({ onClose, onOpenJournal }) {
  const game = useGame();
  const completed = game.player.completed || [];
  const edu = game.player.edu || { questIndex: -1, stepIndex: 0, progress: {} };
  const knowledge = game.player.knowledge || {};
  const quest = currentEduQuest(edu);
  const step = currentEduStep(edu);
  const eduStarted = edu.questIndex >= 0;
  const allStagesDone = STAGES.every(s => completed.includes(s.id));

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel questlog-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">יומן משימות</h2>

        <h3 style={{ marginTop: '.4rem', color: '#4c1d95' }}>שלבי המסע</h3>
        <div className="wg-chain">
          <b className="wg-chain-title">⚙ מכונת הלמידה — 4 שלבי התקדמות</b>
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
                    {s.hint} — גשו לשער במרכז המכונות ולחצו E
                  </div>
                )}
              </div>
            );
          })}
          {allStagesDone && (
            <div className="wg-return" style={{ background: '#dcfce7', color: '#166534', border: '1px solid #166534' }}>
              ✓ כל ארבעת השלבים הושלמו!
            </div>
          )}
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
                      שלב נוכחי: {step.type === 'gameplay' ? 'משימת שטח — ' + (objectiveStatus(step.objective, edu.progress).text) : step.type === 'turnin' ? 'מוכן להגשה אצל דאטה' : 'שיחה/שאלה אצל דאטה'}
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

        <h3 style={{ marginTop: '1rem', color: '#4c1d95' }}>מושגים שנלמדו</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem' }}>
          {CONCEPT_ORDER.map(id => {
            const state = knowledge[id] || 'notIntroduced';
            const open = state !== 'notIntroduced';
            return (
              <span key={id} style={{ fontSize: '.72rem', fontWeight: 700, padding: '.2rem .5rem', borderRadius: '6px', border: '2px solid', borderColor: state === 'mastered' ? '#16a34a' : state === 'practiced' ? '#b45309' : '#6d28d9', color: state === 'mastered' ? '#14532d' : state === 'practiced' ? '#92400e' : '#4c1d95', background: open ? '#fff' : '#e0e7ff' }}>
                {open ? CONCEPTS[id].title : <><Lock size={12} style={{ display: 'inline', verticalAlign: 'middle' }} /> נעול</>}
                {open && <span style={{ marginRight: '.3rem' }}>· {KNOWLEDGE_LABEL[state]}</span>}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}