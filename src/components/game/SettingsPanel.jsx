import React from 'react';
import { useGame } from './GameProvider';

export default function SettingsPanel({ onClose }) {
  const game = useGame();
  const { muted, reducedMotion } = game.player.settings;
  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel settings-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">הגדרות</h2>
        <label className="toggle-row"><input type="checkbox" checked={muted} onChange={e => game.updateSettings({ muted: e.target.checked })} /> השתקת צלילים</label>
        <label className="toggle-row"><input type="checkbox" checked={reducedMotion} onChange={e => game.updateSettings({ reducedMotion: e.target.checked })} /> הפחתת תנועה</label>
        <h3>אופן השליטה</h3>
        <ul className="controls-help">
          <li>חצים או A ו־D — תנועה</li>
          <li>רווח — קפיצה</li>
          <li>E — שיחה, בדיקה ואיסוף</li>
          <li>↑ — כניסה לשער</li>
          <li>J או S — תקיפה · ↓ — התכופפות</li>
          <li>Q — יומן משימות · I — תרמיל · Esc — סגירה</li>
        </ul>
        <button className="pixel-button danger" onClick={() => { if (confirm('לאפס את כל ההתקדמות?')) { game.reset(); onClose(); } }}>איפוס התקדמות</button>
      </div>
    </div>
  );
}
