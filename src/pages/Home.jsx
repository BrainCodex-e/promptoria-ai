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
import StageQuest from '@/components/game/StageQuest';
import { gameEvents } from '@/game/gameEvents';
import { currentGameplayObjective } from '@/lib/curriculum';

export default function Home() {
  const game = useGame();
  const [overlay, setOverlay] = useState(null);
  const [npcKey, setNpcKey] = useState(null);
  const [questId, setQuestId] = useState(null);
  const [nearby, setNearby] = useState(null);
  const [toast, setToast] = useState(null);
  const [subtitle, setSubtitle] = useState(null);
  const [health, setHealth] = useState({ current: 3, max: 3 });
  const [missionActive, setMissionActive] = useState(false);
  // Centralized game state machine. The Phaser scene is paused whenever this
  // is not "playing", and player controls are only enabled when it is "playing".
  // playing   → hub/mission runs, controls live
  // briefing  → pre-mission briefing modal open (hub paused)
  // paused    → a menu modal (journal/map/inventory/questlog/dialogue) is open
  // completed → post-mission debrief modal open (mission paused)
  const [gameState, setGameState] = useState('playing');
  const eduRef = useRef(game.player.edu);
  useEffect(() => { eduRef.current = game.player.edu; }, [game.player.edu]);

  useEffect(() => {
    const offs = [
      gameEvents.on('locked', d => setToast({ text: (d && d.id && d.id.startsWith('stage')) ? '🔒 השלב נעול — השלימו את השלב הקודם כדי לפתוח.' : (d.id === 'final' ? 'מגדל האשליות נעול — אספו את כל שבע אבני החוכמה.' : 'השער נעול — השלימו את המשימה אצל הדמות.'), t: Date.now() })),
      gameEvents.on('collect', d => { game.collectScroll(d.id); setToast({ text: '📜 ' + d.text, t: Date.now() }); }),
      gameEvents.on('machineFactCollected', d => { game.collectFactItem(d.item); setToast({ text: `🎒 ${d.item.name} נוסף לתרמיל!`, t: Date.now() }); }),
      gameEvents.on('nearby', setNearby),
      gameEvents.on('subtitle', s => setSubtitle({ text: s, t: Date.now() })),
      gameEvents.on('playerHealth', setHealth),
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
      // ── Centralized game-state machine ──
      // Mission flow: briefing (hub) → playing (mission) → completed → playing.
      // Region confirms the synchronous scene swap before controls resume.
      gameEvents.on('missionBriefing', () => { setMissionActive(true); setGameState('briefing'); }),
      gameEvents.on('machineReady', () => setGameState('playing')),
      gameEvents.on('bossInstructions', () => setGameState('paused')),
      gameEvents.on('bossStart', () => setGameState('playing')),
      gameEvents.on('machineComplete', d => { game.completeStage((d && d.stageId) || 'stage1'); setGameState('completed'); }),
      gameEvents.on('bossComplete', () => { game.completeBoss(); setGameState('completed'); }),
      gameEvents.on('machineContinue', () => setGameState('playing')),
      gameEvents.on('machineExit', () => { setMissionActive(false); setGameState('playing'); }),
      gameEvents.on('roomDefeated', () => setGameState('paused')),
      gameEvents.on('roomRetry', () => setGameState('playing')),
      // Stages 2-4: opening the console puzzle pauses the world; closing it resumes.
      gameEvents.on('stageConsole', () => setGameState('paused')),
      gameEvents.on('stageConsoleClose', () => setGameState('playing')),
      // Menu modals pause the game. Closing them (closeOverlay) restores "playing".
      gameEvents.on('interact', d => { setNpcKey(d.npcKey); setOverlay('dialogue'); setGameState('paused'); }),
      gameEvents.on('portal', d => { if (d.id === 'final') { setOverlay('final'); } else { setQuestId(d.id); setOverlay('quest'); } setGameState('paused'); }),
      gameEvents.on('openInventory', () => { setOverlay('inventory'); setGameState('paused'); }),
      gameEvents.on('openQuestLog', () => { setOverlay('questlog'); setGameState('paused'); }),
      gameEvents.on('openMap', () => { setOverlay('map'); setGameState('paused'); }),
      gameEvents.on('openJournal', () => { setOverlay('journal'); setGameState('paused'); }),
    ];
    return () => offs.forEach(o => o());
  }, []);

  useEffect(() => { if (toast) { const id = setTimeout(() => setToast(null), 3500); return () => clearTimeout(id); } }, [toast]);
  useEffect(() => { if (subtitle) { const id = setTimeout(() => setSubtitle(null), 1200); return () => clearTimeout(id); } }, [subtitle]);

  // Keep every game dialog keyboard-ready, including multi-step quests whose
  // focused control disappears when the next step is rendered.
  useEffect(() => {
    let frame;
    const focusDialog = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const dialogs = document.querySelectorAll('.stage-dialog, [role="dialog"][aria-modal="true"]');
        const dialog = dialogs[dialogs.length - 1];
        const current = document.activeElement;
        if (!dialog || (dialog.contains(current) && !current.disabled)) return;
        dialog.querySelector('input:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex="0"]')?.focus();
      });
    };
    const observer = new MutationObserver(focusDialog);
    observer.observe(document.body, { childList: true, subtree: true });
    focusDialog();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);

  // Global ESC: closes whatever menu/overlay is open so the player is never trapped.
  // Also releases the mission briefing/debrief so controls always restore to "playing".
  useEffect(() => {
    const onKey = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const menu = e.target.closest?.('.answer-menu, .choices');
        if (menu && e.target.matches('button')) {
          const answers = [...menu.querySelectorAll('button:not([disabled])')];
          const next = (answers.indexOf(e.target) + (e.key === 'ArrowDown' ? 1 : -1) + answers.length) % answers.length;
          e.preventDefault();
          answers[next]?.focus();
          return;
        }
      }
      if (e.key !== 'Escape') return;
      // Menu overlay open (questlog/inventory/map/journal/dialogue/quest) → close it.
      if (overlay) { setOverlay(null); setNpcKey(null); setQuestId(null); setGameState('playing'); return; }
      // Pre-mission briefing → cancel back to hub (don't auto-start the mission).
      if (gameState === 'briefing') { gameEvents.emit('machineExit'); setGameState('playing'); return; }
      // Post-mission debrief → advance (returns to hub via RegionScene).
      if (gameState === 'completed') { gameEvents.emit('machineContinue'); return; }
      // Console puzzle open (paused, no overlay) → close the puzzle only.
      if (gameState === 'paused') { gameEvents.emit('stageConsoleClose'); setGameState('playing'); return; }
      setGameState('playing');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, gameState]);

  const progress = useMemo(() => ({ completed: game.player.completed, scrolls: game.player.scrolls, nickname: game.player.nickname, bossDone: game.player.bossDone }), [game.player.completed, game.player.scrolls, game.player.nickname, game.player.bossDone]);

  if (!game.player.nickname) return <Onboarding />;

  // The Phaser scene is paused unless we are actively playing. This single
  // flag replaces the old scattered pause system (requestPause/machinePaused/locked).
  const paused = gameState !== 'playing';
  const openOverlay = name => { setOverlay(name); setGameState('paused'); };
  const closeOverlay = () => { setOverlay(null); setNpcKey(null); setQuestId(null); setGameState('playing'); };
  const startQuest = id => { setQuestId(id); setOverlay(id === 'final' ? 'final' : 'quest'); setGameState('paused'); };
  const onQuestComplete = id => { if (id === 'final') game.completeFinal(); else game.completeQuest(id); };

  return (
    <div className="game-root" dir="rtl">
      <PhaserGame progress={progress} avatarId={game.player.avatarId} paused={paused} muted={game.player.settings.muted} reducedMotion={game.player.settings.reducedMotion} />
      {(gameState === 'playing' || missionActive) && <GameHUD compact={missionActive} nearby={nearby} health={health} onOpen={openOverlay} />}
      {gameState === 'playing' && !missionActive && <WhisperingGroveQuestTracker />}
      <StageQuest />
      <TouchControls />
      {subtitle && <div className="subtitle" role="status" aria-live="polite">{subtitle.text}</div>}
      {toast && <div className="toast" role="status" aria-live="polite">{toast.text}</div>}
      {overlay === 'dialogue' && npcKey && <DialogueWindow npcKey={npcKey} onClose={closeOverlay} onStartQuest={startQuest} />}
      {overlay === 'quest' && questId && <QuestRouter id={questId} onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'final' && <QuestRouter id="final" onClose={closeOverlay} onComplete={onQuestComplete} />}
      {overlay === 'questlog' && <QuestLog onClose={closeOverlay} onOpenJournal={() => setOverlay('journal')} />}
      {overlay === 'inventory' && <InventoryPanel onClose={closeOverlay} />}
      {overlay === 'map' && <WorldMap onClose={closeOverlay} />}
      {overlay === 'journal' && <KnowledgeJournal onClose={closeOverlay} />}
      {overlay === 'settings' && <SettingsPanel onClose={closeOverlay} />}
    </div>
  );
}
