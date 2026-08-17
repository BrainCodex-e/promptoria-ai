import React from 'react';
import { useGame } from './GameProvider';
import { CONCEPTS, CONCEPT_ORDER, KNOWLEDGE_LABEL } from '@/lib/curriculum';
import { Lock, Check, BookOpen } from 'lucide-react';

// Knowledge journal — lists every concept in the AI learning path. Concepts the
// player has been introduced to show their lesson entry (short explanation +
// example); locked ones show a placeholder. This is the revision hub.
export default function KnowledgeJournal({ onClose }) {
  const game = useGame();
  const knowledge = game.player.knowledge;
  const learned = CONCEPT_ORDER.filter(c => knowledge[c] && knowledge[c] !== 'notIntroduced');

  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel" style={{ maxWidth: 720, width: '100%' }}>
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title" style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
          <BookOpen /> יומן לקחים
        </h2>
        <p className="note" style={{ marginTop: '.25rem' }}>כל רעיון שלמדתם נשמר כאן לחזרה. {learned.length}/{CONCEPT_ORDER.length} נלמדו.</p>

        <div className="inv-grid" style={{ marginTop: '.8rem' }}>
          {CONCEPT_ORDER.map(id => {
            const c = CONCEPTS[id];
            const state = knowledge[id] || 'notIntroduced';
            const open = state !== 'notIntroduced';
            return (
              <div key={id} className={'badge-card' + (open ? '' : ' locked')} style={{ textAlign: 'right', alignItems: 'stretch', gap: '.35rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <b style={{ fontSize: '.85rem' }}>{open ? c.title : '???'}</b>
                  <span style={{ fontSize: '.7rem', fontWeight: 700, color: state === 'mastered' ? '#16a34a' : state === 'practiced' ? '#b45309' : '#6d28d9' }}>
                    {open ? KNOWLEDGE_LABEL[state] : <Lock size={14} />}
                  </span>
                </div>
                {open && <p style={{ fontSize: '.78rem', lineHeight: 1.4, color: '#3b0764' }}>{c.short}</p>}
                {open && <p style={{ fontSize: '.72rem', color: '#6d28d9' }}><b>דוגמה:</b> {c.example}</p>}
              </div>
            );
          })}
        </div>

        {learned.length === 0 && <p className="note" style={{ marginTop: '1rem' }}>עדיין לא למדתם מושגים. דברו עם דאטה ביער הלחישות כדי להתחיל.</p>}
      </div>
    </div>
  );
}