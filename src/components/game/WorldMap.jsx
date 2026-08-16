import React from 'react';
import { useGame } from './GameProvider';
import { regions, finalRegion } from '@/lib/gameData';
import { Lock, Check } from 'lucide-react';

export default function WorldMap({ onClose }) {
  const game = useGame();
  const all = [...regions, finalRegion];
  return (
    <div className="modal-bg" dir="rtl" role="dialog" aria-modal="true">
      <div className="pixel-panel map-panel">
        <button className="icon-btn float-left" onClick={onClose} aria-label="סגירה">✕</button>
        <h2 className="pixel-title">מפת ממלכת ה־AI</h2>
        <div className="map-grid">
          {all.map(r => {
            const open = game.isUnlocked(r.id);
            const done = r.id === 'final' ? game.player.finalDone : game.player.completed.includes(r.id);
            return (
              <div key={r.id} className={open ? 'map-node' : 'map-node locked'}>
                <b>{r.icon} {r.name}</b>
                <span>{done ? <><Check /> הושלם</> : open ? r.npc : <><Lock /> נעול</>}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}