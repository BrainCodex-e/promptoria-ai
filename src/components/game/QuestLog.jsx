import React from 'react';
import { useGame } from './GameProvider';
import { regions, finalRegion } from '@/lib/gameData';
import { WG_QUESTS, currentStage, isStageReady, objectiveStatus } from '@/lib/whisperingGroveQuests';
import { Lock, Check } from 'lucide-react';

export default function QuestLog({ onClose }) {
  const game = useGame();
  const all = [...regions, finalRegion];
  const wg = game.player.wg;
  const st = currentStage(wg);
  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel questlog-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">יומן משימות</h2>

        <div className="wg-chain">
          <b className="wg-chain-title">🌲 שרשרת יער הלחישות — 6 משימות</b>
          {WG_QUESTS.map(q => {
            const isCurrent = st && wg.stage === q.id;
            const isDone = wg.stage > q.id || game.player.completed.includes('training');
            return (
              <div key={q.id} className={'wg-chain-row' + (isCurrent ? ' current' : isDone ? ' done' : ' locked')}>
                <b>{isDone ? '✓' : isCurrent ? '▶' : '🔒'} משימה {q.id} — {q.title}</b>
                {isCurrent && (
                  <ul className="wg-objectives">
                    {q.objectives.map((o, i) => {
                      const s = objectiveStatus(o, wg);
                      return <li key={i} className={s.done ? 'done' : ''}><span className="wg-check">{s.done ? '✓' : '○'}</span><span className="wg-text">{o.text}</span><span className="wg-count">{s.text}</span></li>;
                    })}
                    {isStageReady(q, wg) && <li className="wg-return">🎯 {q.turnIn} — חזרו לדאטה</li>}
                  </ul>
                )}
              </div>
            );
          })}
        </div>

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