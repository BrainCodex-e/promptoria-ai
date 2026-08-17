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
import KnowledgeJournal from '@/components/game/KnowledgeJournal';
import MachineQuest from '@/components/game/MachineQuest';
import { gameEvents } from '@/game/gameEvents';
import { currentGameplayObjective } from '@/lib/curriculum';

export default function Home() {
  const game = useGame();
  const [overlay, setOverlay] = useState(null);
  const [npcKey, setNpcKey] = useState(null);
  const [questId, setQuestId] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [playerX, setPlayerX] = useState(220);
  const [toast, setToast] = useState(null);
  const [subtitle, setSubtitle] = useState(null);
  const [machinePaused, setMachinePaused] = useState(false);
  const eduRef = useRef(game.player.edu);
  useEffect(() => { eduRef.current = game.player.edu; }, [game.player.edu]);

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
      gameEvents.on('openJournal', () => setOverlay('journal')),
      gameEvents.on('subtitle', s => setSubtitle({ text: s, t: Date.now() })),
      // Educational quest chain — world events drive gameplay progress.
      gameEvents.on('kill', d => {
        game.eduGameplayKill(d.type);
        const obj = currentGameplayObjective(eduRef.current);
        if (obj && obj.kind === 'collect' && obj.fromKill === d.type && Math.random() < (obj.dropChance || 0.5)) {
          if ((eduRef.current.progress.collected || 0) < obj.count) {
            game.eduGameplayCollect();
            const names = { training_sample: 'דגימת אימון', labeled_sample: 'דגימה מתויגת', labeled_plant: 'צמח מתויג', inference_crystal: 'גביש הסקה' };
            setToast({ text: '🧪 אספת ' + (names[obj.item] || 'דגימה') + '!', t: Date.now() });
          }
        }
      }),
      gameEvents.on('reach', loc => { game.eduGameplayVisit(loc); setToast({ text: '🧭 חקרתם אזור חדש ביער.', t: Date.now() }); }),
      gameEvents.on('interactObject', d => {
        game.eduGameplayInteract(d.id);
        const obj = currentGameplayObjective(eduRef.current);
        if (obj && obj.kind === 'elite' && (d.id === 'hidden_nest' || d.id === 'corrupted_heart')) {
          gameEvents.emit('spawnElite', { x: d.x, y: d.y });
        } else if (d.id !== 'corrupted_heart') {
          setToast({ text: '🌿 בחנתם את העצם.', t: Date.now() });
        }
      }),
      gameEvents.on('eliteDefeated', () => { game.eduGameplayDefeatElite(); setToast({ text: '✨ הבסת את השומר! חזרו לדאטה להמשך.', t: Date.now() }); }),
      gameEvents.on('requestPause', setMachinePaused),
    ];
    return () => offs.forEach(o => o());
  }, []);

  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(null), 3500); return () => clearTimeout(id); } }, [toast]);
  useEffect(() => { if (subtitle) { const id = setTimeout(() => setSubtitle(null), 1200); return () => clearTimeout(id); } }, [subtitle]);

  // Global ESC: closes whatever menu/overlay is open so the player is never trapped.
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape' && overlay) { setOverlay(null); setNpcKey(null); setQuestId(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay]);

  const progress = useMemo(() => ({ completed: game.player.completed, scrolls: game.player.scrolls, nickname: game.player.nickname }), [game.player.completed, game.player.scrolls, game.player.nickname]);

  if (!game.player.nickname) return <Onboarding />;

  const paused = overlay !== null || machinePaused;
  const closeOverlay = () => { setOverlay(null); setNpcKey(null); setQuestId(null); };
  const startQuest = id => { setQuestId(id); setOverlay(id === 'final' ? 'final' : 'quest'); };
  const onQuestComplete = id => { if (id === 'final') game.completeFinal(); else game.completeQuest(id); };

  return (
    <div className="game-root" dir="rtl">
      <PhaserGame progress={progress} avatarId={game.player.avatarId} paused={paused} muted={game.player.settings.muted} reducedMotion={game.player.settings.reducedMotion} />
      <GameHUD nearby={nearby} playerX={playerX} onOpen={setOverlay} />
      <WhisperingGroveQuestTracker />
      <MachineQuest />
      <TouchControls />
      {subtitle && <div className="subtitle" role="status" aria-live="polite">{subtitle.text}</div>}
      {toast && <div className="toast" role="status" aria-live="polite">{toast.text}</div>}
      {overlay === 'dialogue' && npcKey && <DialogueWindow npcKey={npcKey} onClose={closeOverlay} onStartQuest={startQuest} />}
      {overlay === 'quest' && questId && <QuestRouter id={questId} onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'final' && <QuestRouter id="final" onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'questlog' && <QuestLog onClose={() => setOverlay(null)} onOpenJournal={() => setOverlay('journal')} />}
      {overlay === 'inventory' && <InventoryPanel onClose={() => setOverlay(null)} />}
      {overlay === 'map' && <WorldMap onClose={() => setOverlay(null)} />}
      {overlay === 'journal' && <KnowledgeJournal onClose={() => setOverlay(null)} />}
      {overlay === 'settings' && <SettingsPanel onClose={() => setOverlay(null)} />}
    </div>
  );
}