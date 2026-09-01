import React from 'react';
import { useGame } from './GameProvider';
import { FINAL_BOSS, STAGES } from '@/lib/stages';
import { Lock, BookOpen } from 'lucide-react';

// Revision hub for the six-stage journey and its final boss.
export default function KnowledgeJournal({ onClose }) {
  const game = useGame();
  const entries = [...STAGES, FINAL_BOSS];
  const isLearned = entry => entry.id === 'boss' ? game.player.bossDone : game.player.completed.includes(entry.id);
  const learned = entries.filter(isLearned);

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel" style={{ maxWidth: 720, width: '100%' }}>
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title" style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          <BookOpen /> יומן לקחים
        </h2>
        <p className="note" style={{ marginTop: '.25rem' }}>כל לקח שסיימתם נשמר כאן לחזרה. {learned.length}/{entries.length} נלמדו.</p>

        <div className="inv-grid" style={{ marginTop: '.8rem' }}>
          {entries.map(entry => {
            const open = isLearned(entry);
            return (
              <div key={entry.id} className={'badge-card' + (open ? '' : ' locked')} style={{ textAlign: 'right', alignItems: 'stretch', gap: '.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b style={{ fontSize: '.85rem' }}>{open ? `${entry.emoji} ${entry.title}` : 'לקח נעול'}</b>
                  <span style={{ fontSize: '.7rem', fontWeight: 700, color: open ? '#16a34a' : '#6d28d9' }}>{open ? 'נלמד ✓' : <Lock size={14} />}</span>
                </div>
                {open && <p style={{ fontSize: '.78rem', lineHeight: 1.4, color: '#3b0764' }}>{entry.rule}</p>}
                {open && <ul style={{ margin: 0, paddingRight: '1rem', fontSize: '.72rem', color: '#6d28d9' }}>{entry.recap.slice(0, 2).map((lesson, index) => <li key={index}>{lesson}</li>)}</ul>}
              </div>
            );
          })}
        </div>

        {learned.length === 0 && <p className="note" style={{ marginTop: '1rem' }}>השלימו את השלב הראשון כדי לפתוח כאן את הלקח הראשון.</p>}
      </div>
    </div>
  );
}
