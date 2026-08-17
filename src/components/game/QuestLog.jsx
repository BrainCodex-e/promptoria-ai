import React from 'react';
import { useGame } from './GameProvider';
import { regions, finalRegion } from '@/lib/gameData';
import { WG_EDU_QUESTS, CONCEPTS, CONCEPT_ORDER, currentEduQuest, currentEduStep, objectiveStatus, objectiveMet, KNOWLEDGE_LABEL } from '@/lib/curriculum';
import { Lock, Check, BookOpen } from 'lucide-react';

export default function QuestLog({ onClose, onOpenJournal }) {
  const game = useGame();
  const all = [...regions, finalRegion];
  const edu = game.player.edu;
  const quest = currentEduQuest(edu);
  const step = currentEduStep(edu);
  const knowledge = game.player.knowledge;
  const regionDone = game.player.completed.includes('training');

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel questlog-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">יומן משימות</h2>

        <div className="wg-chain">
          <b className="wg-chain-title">🌲 שרשרת יער הלחישות — למידה אקדמית</b>
          {WG_EDU_QUESTS.map(q => {
            const isCurrent = quest && edu.questIndex === q.id - 1;
            const isDone = regionDone || edu.questIndex > q.id - 1;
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

        <button className="pixel-button" style={{ marginTop: '.8rem', display: 'inline-flex', alignItems: 'center', gap: '.4rem' }} onClick={onOpenJournal || (() => game && null)}>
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

        <h3 style={{ marginTop: '1rem', color: '#4c1d95' }}>אזורים</h3>
        {all.map(r => {
          const open = game.isUnlocked(r.id);
          const done = r.id === 'final' ? game.player.finalDone : game.player.completed.includes(r.id);
          return (
            <div key={r.id} className={open ? 'questlog-row' : 'questlog-row locked'}>
              <b>{r.icon} {r.name}</b>
              <span>{done ? <><Check /> {r.quest}</> : open ? r.quest : <><Lock /> נעול</>}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}