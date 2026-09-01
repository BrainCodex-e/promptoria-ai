import React from 'react';
import { useGame } from './GameProvider';
import { STAGES, STAGE1_FACT_ITEMS } from '@/lib/stages';
import { Check, Lock } from 'lucide-react';

export default function InventoryPanel({ onClose }) {
  const game = useGame();
  const completedStages = STAGES.filter(stage => game.player.completed.includes(stage.id));
  const facts = new Map(game.player.factItems.map(item => [item.id, item]));

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true" aria-labelledby="inventory-title">
      <div className="pixel-panel inv-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 id="inventory-title" className="pixel-title">🎒 התרמיל שלי</h2>
        <p className="inventory-intro">כאן נשמרים הדברים שעוזרים במסע: עובדות לקריאה, פרסים והתקדמות בשלבים.</p>

        <div className="inventory-summary" aria-label="סיכום התרמיל">
          <span><b>{facts.size}/5</b><small>עובדות על AI</small></span>
          <span><b>{completedStages.length}/6</b><small>שלבים שהושלמו</small></span>
          <span><b>{game.player.stageRewards.length}</b><small>פרסים מיוחדים</small></span>
        </div>

        <section>
          <h3>💎 כיס העובדות</h3>
          <p>אספו את חמשת הגבישים בשלב הראשון. פתחו את התרמיל כדי לקרוא שוב לפני שאלות הסיום.</p>
          <div className="fact-items">
            {STAGE1_FACT_ITEMS.map(expected => {
              const item = facts.get(expected.id);
              return item ? (
                <article key={expected.id} className="fact-item"><span>💎</span><div><b>{item.name}</b><p>{item.fact}</p></div></article>
              ) : (
                <article key={expected.id} className="fact-item locked"><Lock aria-hidden="true" /><div><b>גביש שטרם נאסף</b><p>הביסו יצור בשלב הראשון ואספו את הגביש שייפול.</p></div></article>
              );
            })}
          </div>
        </section>

        <section>
          <h3>🏆 פרסי מסע</h3>
          <div className="fact-items">
            {game.player.stageRewards.length ? game.player.stageRewards.map(item => (
              <article key={item.id} className="fact-item reward-item"><span>{item.icon}</span><div><b>{item.name}</b><p>{item.description}</p></div></article>
            )) : <p className="inventory-empty">עדיין אין פרסים. הפרס הראשון מחכה בתיבת האוטומציה בשלב השני.</p>}
          </div>
        </section>

        <section>
          <h3>🚪 התקדמות במסע</h3>
          <div className="inv-grid">
            {STAGES.map(stage => {
              const done = game.player.completed.includes(stage.id);
              return (
                <article key={stage.id} className={`inventory-card${done ? ' done' : ' locked'}`}>
                  <span>{stage.emoji}</span><b>{stage.title}</b>
                  <small>{done ? <><Check size={15} aria-hidden="true" /> הושלם</> : <><Lock size={14} aria-hidden="true" /> טרם הושלם</>}</small>
                </article>
              );
            })}
          </div>
        </section>

        {game.player.bossDone && (
          <div className="certificate">
            <h2>🔍 תעודת בדיקת עובדות</h2>
            <p>התעודה שלכם: <b>שומרי הבינה</b></p>
            <p>על השלמת ששת שלבי ה־AI והבסת שומר ההזיות בעזרת מקורות אמינים ושיקול דעת אנושי.</p>
          </div>
        )}
        <p className="inventory-close-hint">Esc או ✕ — סגירת התרמיל</p>
      </div>
    </div>
  );
}
