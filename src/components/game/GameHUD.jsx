import React from 'react';
import { useGame } from './GameProvider';
import { avatars } from '@/lib/gameData';
import { STAGES, stageStatus } from '@/lib/stages';

export default function GameHUD({ nearby, playerX, health, onOpen }) {
  const game = useGame();
  const avatar = avatars.find(a => a.id === (game.player.avatarId === 'fairy' ? 'archer' : game.player.avatarId)) || avatars[0];
  const completed = game.player.completed || [];
  const allDone = STAGES.every(s => completed.includes(s.id));
  const currentStage = STAGES.find(s => stageStatus(completed, s.id) === 'available');
  const nearStage = nearby?.npc ? STAGES.find(s => s.id === nearby.npc) : null;
  const objective = allDone ? 'כל השלבים הושלמו! 🏆' : (nearStage ? `${nearStage.emoji} ${nearStage.title}` : (currentStage ? `${currentStage.emoji} ${currentStage.title} — ${currentStage.hint}` : 'מרכז המכונות'));
  // Map player X (0..1800) across the minimap width.
  const HUB_W = 1800;
  const slots = [
    { key: 'E', label: nearby?.questObject ? 'בחינה' : 'אינטראקציה', on: !!(nearby?.npc || nearby?.questObject) },
    { key: 'J', label: avatar.actionLabel, on: true, act: () => {} },
    { key: '↓', label: 'התכופפות', on: true, act: () => {} },
    { key: '↑', label: 'שער', on: !!nearby?.portal },
    { key: 'Q', label: 'משימות', on: true, act: () => onOpen('questlog') },
    { key: 'I', label: 'תרמיל', on: true, act: () => onOpen('inventory') },
    { key: 'M', label: 'מפה', on: true, act: () => onOpen('map') },
    { key: '⚙', label: 'הגדרות', on: true, act: () => onOpen('settings') },
  ];
  return (
    <div className="hud" dir="rtl">
      <div className="hud-top">
        <div className="hud-tl">
          <span className="hud-avatar">{avatar.emoji}</span>
          <div>
            <b>{avatar.label}</b>
            <div aria-label={`חיים ${health.current} מתוך ${health.max}`} style={{ color: '#fb7185', fontSize: '1.15rem', letterSpacing: '.08rem', lineHeight: 1 }}>{'♥'.repeat(health.current)}{'♡'.repeat(health.max - health.current)}</div>
            <div className="xp-wrap"><span>דרגה {game.level}</span><div className="xp-track"><i style={{ width: game.xpPct + '%' }} /></div></div>
          </div>
        </div>
        <div className="hud-tc">
          <b>מרכז המכונות</b>
          <div className="minimap" aria-hidden="true">
            {STAGES.map(s => <i key={s.id} className={completed.includes(s.id) ? 'dot done' : 'dot'} style={{ right: (s.portalX / HUB_W * 100) + '%' }} />)}
            <i className="player-dot" style={{ right: (Math.min(Math.max(playerX, 0), HUB_W) / HUB_W * 100) + '%' }} />
          </div>
        </div>
        <div className="hud-tr"><small>משימה פעילה</small><b>{objective}</b></div>
      </div>
      <div className="action-bar">
        {slots.map(s => (
          <button key={s.key} className={s.on ? 'slot on' : 'slot'} onClick={s.act || (() => {})} aria-label={s.label}>
            <span className="key">{s.key}</span><span className="lbl">{s.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
