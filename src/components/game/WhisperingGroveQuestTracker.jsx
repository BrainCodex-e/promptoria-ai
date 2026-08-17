import React from 'react';
import { useGame } from './GameProvider';
import { currentEduQuest, currentEduStep, currentGameplayObjective, objectiveStatus, objectiveMet } from '@/lib/curriculum';

// In-world tracker for the active educational quest. Shows the current quest,
// the current gameplay objective with live progress, and a "return to guide"
// prompt when the objective is met. Teach/question steps happen in the dialogue,
// so the tracker just nudges the player back to דאטה.
export default function WhisperingGroveQuestTracker() {
  const game = useGame();
  const edu = game.player.edu;
  const quest = currentEduQuest(edu);
  if (!quest) return null;

  const step = currentEduStep(edu);
  const obj = currentGameplayObjective(edu);
  const showReturn = step && step.type === 'gameplay' && obj && objectiveMet(obj, edu.progress);

  return (
    <div className="wg-tracker" dir="rtl" role="status" aria-live="polite">
      <div className="wg-tracker-head">
        <b>🌲 משימה {quest.id}/6</b>
        <span>{quest.title}</span>
      </div>
      {obj ? (
        <ul className="wg-objectives">
          <li className={showReturn ? 'done' : ''}>
            <span className="wg-check">{showReturn ? '✓' : '○'}</span>
            <span className="wg-text">{step.text}</span>
            <span className="wg-count">{objectiveStatus(obj, edu.progress).text}</span>
          </li>
        </ul>
      ) : (
        <div className="wg-hint">דברו עם דאטה כדי להמשיך בלמידה.</div>
      )}
      {showReturn && <div className="wg-return">🎯 חזרו לדאטה להמשך</div>}
    </div>
  );
}