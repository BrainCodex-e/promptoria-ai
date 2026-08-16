import React from 'react';
import { useGame } from './GameProvider';
import { regions, finalRegion } from '@/lib/gameData';
import { Lock } from 'lucide-react';

export default function InventoryPanel({ onClose }) {
  const game = useGame();
  const all = [...regions, finalRegion];
  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel inv-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">התרמיל</h2>
        <h3>אבני החוכמה</h3>
        <div className="inv-grid">
          {all.map(r => {
            const got = r.id === 'final' ? game.player.finalDone : game.player.completed.includes(r.id);
            return (
              <article key={r.id} className={got ? 'slot' : 'slot locked'}>
                {got ? <><span>{r.icon}</span><b>{r.item}</b><small>{r.name}</small></> : <><Lock /><b>נעול</b><small>{r.name}</small></>}
              </article>
            );
          })}
        </div>
        <h3>תגים</h3>
        <div className="inv-grid">
          {all.map(r => {
            const got = r.id === 'final' ? game.player.finalDone : game.player.completed.includes(r.id);
            return <article key={r.id} className={got ? 'badge-card' : 'badge-card locked'}>{got ? <><span>🏅</span><b>{r.badge}</b></> : <><Lock /><b>נעול</b></>}</article>;
          })}
        </div>
        <h3>מגילות ידע</h3>
        <p>נאספו {game.player.scrolls.length} מתוך 7 מגילות.</p>
        {game.player.finalDone && (
          <div className="certificate">
            <h2>🎓 תעודת שומר/ת הבינה המלאכותית</h2>
            <p>הוענקה ל: <b>{game.player.nickname}</b></p>
            <p>השלימ/ה את כל שבע אבני החוכמה ואת מגדל האשליות בממלכת פרומפטוריה.</p>
          </div>
        )}
      </div>
    </div>
  );
}