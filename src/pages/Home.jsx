import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import WhisperingGroveQuestTracker from '@/components/game/WhisperingGroveQuestTracker';
import { gameEvents } from '@/game/gameEvents';
import { currentStage } from '@/lib/whisperingGroveQuests';

export default function Home() {
  const game = useGame();
  const [overlay, setOverlay] = useState(null);
  const [npcKey, setNpcKey] = useState(null);
  const [questId, setQuestId] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [playerX, setPlayerX] = useState(220);
  const [toast, setToast] = useState(null);
  const [subtitle, setSubtitle] = useState(null);
  const wgRef = useRef(game.player.wg);
  useEffect(() => { wgRef.current = game.player.wg; }, [game.player.wg]);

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
      // Whispering Grove quest chain — world events drive the quest state.
      gameEvents.on('kill', d => {
        const st = currentStage(wgRef.current);
        game.wgKill(d.type);
        if (!st) return;
        st.objectives.forEach(o => {
          if (o.kind === 'collect' && o.fromKill === d.type && Math.random() < (o.dropChance || 0.3)) {
            if ((wgRef.current.collected || 0) < o.count) {
              game.wgCollect();
              setToast({ text: '🧪 אספת ' + (o.item === 'sap' ? 'טיפת שרף מושחת' : 'שורש מושחת') + '!', t: Date.now() });
            }
          }
        });
      }),
      gameEvents.on('reach', loc => { game.wgVisit(loc); setToast({ text: '🧭 חקרתם אזור חדש ביער.', t: Date.now() }); }),
      gameEvents.on('interactObject', d => {
        const st = currentStage(wgRef.current);
        game.wgInteractObject(d.id);
        if (d.id === 'corrupted_heart') {
          // The heart only summons the elite boss during stage 6.
          const isHeartStage = st && st.objectives.some(o => o.kind === 'interact' && o.object === 'corrupted_heart');
          if (isHeartStage) gameEvents.emit('spawnElite', { x: d.x, y: d.y });
          else setToast({ text: 'לב ההשחתה פועם — אינכם מוכנים עדיין להתמודד איתו.', t: Date.now() });
        } else {
          setToast({ text: '🌿 טיהרתם עצם מושחת.', t: Date.now() });
        }
      }),
      gameEvents.on('eliteDefeated', () => { game.wgDefeatElite(); setToast({ text: '✨ הבסת את השומר הקדמון! חזרו לדאטה.', t: Date.now() }); }),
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
      <WhisperingGroveQuestTracker />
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