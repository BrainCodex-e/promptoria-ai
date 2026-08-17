import React from 'react';
import { useGame } from './GameProvider';
import { currentStage, isStageReady, objectiveStatus } from '@/lib/whisperingGroveQuests';

// In-world quest tracker for the Whispering Grove chain. Renders while a stage
// is active (1-6). Shows the current stage, its objectives with live progress,
// and a "Return to Forest Guide" prompt when all objectives are done.
export default function WhisperingGroveQuestTracker() {
  const game = useGame();
  const wg = game.player.wg;
  const stage = currentStage(wg);
  if (!stage) return null;
  const ready = isStageReady(stage, wg);
  const stageNum = wg.stage;

  return (
    <div className="wg-tracker" dir="rtl" role="status" aria-live="polite">
      <div className="wg-tracker-head">
        <b>🌲 משימה {stageNum}/6</b>
        <span>{stage.title}</span>
      </div>
      <ul className="wg-objectives">
        {stage.objectives.map((o, i) => {
          const st = objectiveStatus(o, wg);
          return (
            <li key={i} className={st.done ? 'done' : ''}>
              <span className="wg-check">{st.done ? '✓' : '○'}</span>
              <span className="wg-text">{o.text}</span>
              <span className="wg-count">{st.text}</span>
            </li>
          );
        })}
      </ul>
      {ready ? (
        <div className="wg-return">🎯 {stage.turnIn} — חזרו לדאטה</div>
      ) : (
        <div className="wg-hint">השלימו את היעדים, אז חזרו לדאטה להגשת המשימה.</div>
      )}
    </div>
  );
}