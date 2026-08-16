import React, { useState, useEffect, useMemo } from 'react';
import { useGame } from '@/components/game/GameProvider';
import Onboarding from '@/components/game/Onboarding';
import PhaserGame from '@/game/PhaserGame';
import GameHUD from '@/components/game/GameHUD';
import DialogueWindow from '@/components/game/DialogueWindow';
import QuestLog from '@/components/game/QuestLog';
import InventoryPanel from '@/components/game/InventoryPanel';
import WorldMap from '@/components/game/WorldMap';
import SettingsPanel from '@/components/game/SettingsPanel';
import TouchControls from '@/components/game/TouchControls';
import QuestRouter from '@/components/game/quests';
import { gameEvents } from '@/game/gameEvents';

export default function Home() {
  const game = useGame();
  const [overlay, setOverlay] = useState(null);
  const [npcKey, setNpcKey] = useState(null);
  const [questId, setQuestId] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [playerX, setPlayerX] = useState(220);
  const [toast, setToast] = useState(null);
  const [subtitle, setSubtitle] = useState(null);

  useEffect(() => {
    const offs = [
      gameEvents.on('interact', d => { setNpcKey(d.npcKey); setOverlay('dialogue'); }),
      gameEvents.on('portal', d => { if (d.id === 'final') { setOverlay('final'); } else { setQuestId(d.id); setOverlay('quest'); } }),
      gameEvents.on('locked', d => setToast({ text: d.id === 'final' ? 'מגדל האשליות נעול — אספו את כל שבע אבני החוכמה.' : 'השער נעול — השלימו את המשימה אצל הדמות.', t: Date.now() })),
      gameEvents.on('collect', d => { game.collectScroll(d.id); setToast({ text: '📜 ' + d.text, t: Date.now() }); }),
      gameEvents.on('nearby', setNearby),
      gameEvents.on('player', d => setPlayerX(d.x)),
      gameEvents.on('openInventory', () => setOverlay('inventory')),
      gameEvents.on('openQuestLog', () => setOverlay('questlog')),
      gameEvents.on('openMap', () => setOverlay('map')),
      gameEvents.on('subtitle', s => setSubtitle({ text: s, t: Date.now() })),
    ];
    return () => offs.forEach(o => o());
  }, []);

  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(null), 3500); return () => clearTimeout(id); } }, [toast]);
  useEffect(() => { if (subtitle) { const id = setTimeout(() => setSubtitle(null), 1200); return () => clearTimeout(id); } }, [subtitle]);

  const progress = useMemo(() => ({ completed: game.player.completed, scrolls: game.player.scrolls, nickname: game.player.nickname }), [game.player.completed, game.player.scrolls, game.player.nickname]);

  if (!game.player.nickname) return <Onboarding />;

  const paused = overlay !== null;
  const closeOverlay = () => { setOverlay(null); setNpcKey(null); setQuestId(null); };
  const startQuest = id => { setQuestId(id); setOverlay(id === 'final' ? 'final' : 'quest'); };
  const onQuestComplete = id => { if (id === 'final') game.completeFinal(); else game.completeQuest(id); };

  return (
    <div className="game-root" dir="rtl">
      <PhaserGame progress={progress} avatarId={game.player.avatarId} paused={paused} muted={game.player.settings.muted} reducedMotion={game.player.settings.reducedMotion} />
      <GameHUD nearby={nearby} playerX={playerX} onOpen={setOverlay} />
      <TouchControls />
      {subtitle && <div className="subtitle" role="status" aria-live="polite">{subtitle.text}</div>}
      {toast && <div className="toast" role="status" aria-live="polite">{toast.text}</div>}
      {overlay === 'dialogue' && npcKey && <DialogueWindow npcKey={npcKey} onClose={closeOverlay} onStartQuest={startQuest} />}
      {overlay === 'quest' && questId && <QuestRouter id={questId} onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'final' && <QuestRouter id="final" onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'questlog' && <QuestLog onClose={() => setOverlay(null)} />}
      {overlay === 'inventory' && <InventoryPanel onClose={() => setOverlay(null)} />}
      {overlay === 'map' && <WorldMap onClose={() => setOverlay(null)} />}
      {overlay === 'settings' && <SettingsPanel onClose={() => setOverlay(null)} />}
    </div>
  );
}