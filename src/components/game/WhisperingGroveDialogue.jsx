import React from 'react';
import { useGame } from './GameProvider';
import { currentStage, isStageReady, objectiveStatus } from '@/lib/whisperingGroveQuests';

// Forest Guide (דאטה) dialogue: starts the chain, shows the current stage
// status, and accepts the turn-in when all objectives are complete. The reward
// is granted here (on turn-in), never automatically on a kill counter.
export default function WhisperingGroveDialogue({ onClose }) {
  const game = useGame();
  const wg = game.player.wg;
  const stage = currentStage(wg);
  const completed = game.player.completed.includes('training');

  const start = () => { game.wgStart(); onClose(); };
  const turnIn = () => { game.wgTurnIn(); };

  let body;
  if (completed || wg.stage >= 7) {
    body = (
      <div className="wg-dialog-body">
        <p><b>דאטה:</b> "היער שב לאיזון בזכותך. הדרך ליער הלחישות 02 פתוחה כעת — המשיכו מזרחה אל השער."</p>
        <div className="dialogue-actions">
          <button className="pixel-button" onClick={onClose}>סגור</button>
        </div>
      </div>
    );
  } else if (!stage) {
    body = (
      <div className="wg-dialog-body">
        <p><b>דאטה:</b> "ברוכים הבאים ליער הלחישות. משהו משתנה כאם לאחרונה — הרירבים חשודים, והעצים משתנים. עזרו לי לחקור."</p>
        <div className="dialogue-actions">
          <button className="pixel-button" onClick={start}>התחילו את המשימה הראשונה</button>
          <button className="text-btn" onClick={onClose}>אחזור מאוחר יותר</button>
        </div>
      </div>
    );
  } else {
    const ready = isStageReady(stage, wg);
    body = (
      <div className="wg-dialog-body">
        <div className="wg-dialog-stage"><b>משימה {wg.stage}/6 — {stage.title}</b></div>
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
          <>
            <p><b>דאטה:</b> "הצלחת בכל היעדים. מצוין! קבל את תגמולך והמשך הלאה."</p>
            <div className="dialogue-actions">
              <button className="pixel-button" onClick={turnIn}>הגשת משימה וקבלת תגמול</button>
              <button className="text-btn" onClick={onClose}>לא עכשיו</button>
            </div>
          </>
        ) : (
          <>
            <p><b>דאטה:</b> "עדיין לא סיימת את כל היעדים. המשך לחקור ולחימה — אחזור אליי כשתסיים."</p>
            <div className="dialogue-actions">
              <button className="text-btn" onClick={onClose}>אחזור אליך בסיום</button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="dialogue-overlay" dir="rtl" role="dialog" aria-modal="true">
      <div className="dialogue-box" style={{ '--accent': '#16a34a', maxWidth: 640 }}>
        <div className="portrait" style={{ background: '#16a34a' }} aria-hidden="true"><span>🧚</span></div>
        <div className="dialogue-content">{body}</div>
      </div>
    </div>
  );
}