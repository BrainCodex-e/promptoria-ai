import React from 'react';
import { regions, finalRegion } from '@/lib/gameData';

export default function QuestShell({ id, onClose, children, footer }) {
  const region = id === 'final' ? finalRegion : regions.find(r => r.id === id);
  return (
    <div className="quest-overlay" dir="rtl" role="dialog" aria-modal="true">
      <div className="quest-box" style={{ '--accent': region.accent || '#7c3aed' }}>
        <header>
          <h2>{region.icon} {region.name}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="סגירה">✕</button>
        </header>
        <div className="quest-body">{children}</div>
        {footer}
      </div>
    </div>
  );
}