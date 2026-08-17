import React from 'react';
import { useGame } from './GameProvider';
import { regions, finalRegion, avatars } from '@/lib/gameData';

export default function GameHUD({ nearby, playerX, onOpen }) {
  const game = useGame();
  const avatar = avatars.find(a => a.id === game.player.avatarId) || avatars[0];
  const next = regions.find(r => !game.player.completed.includes(r.id));
  const active = nearby?.npc ? (regions.find(r => r.npcKey === nearby.npc) || finalRegion) : (game.player.completed.length === regions.length ? finalRegion : next);
  const objective = game.player.finalDone ? 'המסע הושלם! כל הכבוד 🏆' : (active ? active.quest : 'הכפר פרומפטוריה');
  const inMachines = nearby?.region === 'machines';
  const slots = [
    { key: 'E', label: nearby?.questObject ? 'בחינה' : 'אינטראקציה', on: !!(nearby?.npc || nearby?.questObject) },
    inMachines
      ? { key: 'J', label: 'חרב', on: true, act: () => {} }
      : { key: 'J', label: 'שיעורים', on: true, act: () => onOpen('journal') },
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
            <b>{game.player.nickname}</b>
            <div className="xp-wrap"><span>דרגה {game.level}</span><div className="xp-track"><i style={{ width: game.xpPct + '%' }} /></div></div>
          </div>
        </div>
        <div className="hud-tc">
          <b>כפר פרומפטוריה</b>
          <div className="minimap" aria-hidden="true">
            {regions.map(r => <i key={r.id} className={game.player.completed.includes(r.id) ? 'dot done' : 'dot'} style={{ right: (r.x / 3900 * 100) + '%' }} />)}
            <i className="player-dot" style={{ right: (playerX / 3900 * 100) + '%' }} />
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