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
        <h3>פריטי מידע על AI</h3>
        <p>נאספו {game.player.factItems.length} מתוך 5 פריטים במשימת גבישי הידע.</p>
        <div className="fact-items">
          {game.player.factItems.length ? game.player.factItems.map(item => (
            <article key={item.id} className="fact-item"><span>💎</span><div><b>{item.name}</b><p>{item.fact}</p></div></article>
          )) : <p>עדיין אין כאן פריטי מידע. יצורי השלב הראשון מחזיקים אותם.</p>}
        </div>
        <h3>פרסי מסע</h3>
        <div className="fact-items">
          {game.player.stageRewards.length ? game.player.stageRewards.map(item => <article key={item.id} className="fact-item"><span>{item.icon}</span><div><b>{item.name}</b><p>{item.description}</p></div></article>) : <p>פתחו תיבות מיוחדות במשימות כדי למצוא פרסים.</p>}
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
            <p>הוענקה ל: <b>שומר/ת הבינה</b></p>
            <p>השלימ/ה את כל שבע אבני החוכמה ואת מגדל האשליות במשחק שומרי הבינה.</p>
          </div>
        )}
        {game.player.bossDone && (
          <div className="certificate">
            <h2>🔍 תעודת בודק/ת עובדות צעיר/ה</h2>
            <p>הוענקה ל: <b>שומר/ת הבינה</b></p>
            <p>על השלמת ששת שלבי ה־AI והבסת שומר ההזיות בעזרת מקורות אמינים ושיקול דעת אנושי.</p>
          </div>
        )}
      </div>
    </div>
  );
}
