import React from 'react';
import { regions, finalRegion } from '@/lib/gameData';
import { useGame } from './GameProvider';
import WhisperingGroveDialogue from './WhisperingGroveDialogue';

export default function DialogueWindow({ npcKey, onClose, onStartQuest }) {
  const game = useGame();
  if (npcKey === 'data') return <WhisperingGroveDialogue onClose={onClose} />;
  const isFinal = npcKey === 'king';
  const region = isFinal ? finalRegion : regions.find(r => r.npcKey === npcKey);
  if (!region) return null;
  const done = !isFinal && game.player.completed.includes(region.id);
  const finalReady = isFinal && game.player.completed.length === regions.length;
  const accent = isFinal ? '#facc15' : (region.accent || '#7c3aed');
  return (
    <div className="dialogue-overlay" dir="rtl" role="dialog" aria-modal="true">
      <div className="dialogue-box" style={{ '--accent': accent }}>
        <div className="portrait" style={{ background: accent }} aria-hidden="true"><span>{isFinal ? '👑' : region.icon}</span></div>
        <div className="dialogue-content">
          <h3>{region.npc}</h3>
          <ul>{region.intro.map((l, i) => <li key={i}>{l}</li>)}</ul>
          <div className="dialogue-actions">
            {isFinal ? (finalReady
              ? <button className="pixel-button" onClick={() => onStartQuest('final')}>התחילו את האתגר הסופי</button>
              : <b className="warn">השער נעול — אספו את כל שבע אבני החוכמה.</b>)
              : (done ? <><button className="pixel-button" onClick={() => onStartQuest(region.id)}>לשחק שוב</button><span className="done-tag">✓ משימה הושלמה</span></>
                : <button className="pixel-button" onClick={() => onStartQuest(region.id)}>התחילו משימה</button>)}
            <button className="text-btn" onClick={onClose}>סגור</button>
          </div>
        </div>
      </div>
    </div>
  );
}