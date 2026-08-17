import React, { createContext, useContext, useState, useEffect } from 'react';
import { xpPerLevel, questXp, scrollXp, finalXp, regions } from '@/lib/gameData';
import { currentStage, isStageReady } from '@/lib/whisperingGroveQuests';

const GameContext = createContext(null);
const KEY = 'promptoria-v2';
const defaultState = {
  nickname: '', avatarId: 'wizard', xp: 0, completed: [], inventory: [],
  scrolls: [], finalDone: false, settings: { muted: false, reducedMotion: false },
  wg: { stage: 0, kills: 0, collected: 0, locations: [], objects: [], elite: false },
  wg02Unlocked: false,
};

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { ...defaultState, ...saved, wg: { ...defaultState.wg, ...(saved.wg || {}) } };
  } catch { return { ...defaultState }; }
}
function levelOf(xp) { return Math.min(8, Math.floor(xp / xpPerLevel) + 1); }

export function GameProvider({ children }) {
  const [player, setPlayer] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(player)); }, [player]);

  const start = (nickname, avatarId) => setPlayer(p => ({ ...p, nickname, avatarId }));
  const completeQuest = (id) => setPlayer(p => {
    if (p.completed.includes(id)) return p;
    const r = regions.find(x => x.id === id);
    return { ...p, xp: p.xp + questXp, completed: [...p.completed, id], inventory: [...p.inventory, r.item] };
  });
  const collectScroll = (id) => setPlayer(p => p.scrolls.includes(id) ? p : { ...p, xp: p.xp + scrollXp, scrolls: [...p.scrolls, id] });
  const completeFinal = () => setPlayer(p => p.finalDone ? p : { ...p, xp: p.xp + finalXp, finalDone: true, inventory: [...p.inventory, 'אבן החוכמה'] });
  const updateSettings = (s) => setPlayer(p => ({ ...p, settings: { ...p.settings, ...s } }));

  // ── Whispering Grove quest chain ──────────────────────────────────────────
  const wgStart = () => setPlayer(p => (p.wg && p.wg.stage > 0 ? p : {
    ...p, wg: { stage: 1, kills: 0, collected: 0, locations: [], objects: [], elite: false },
  }));
  const wgKill = (type) => setPlayer(p => {
    const st = currentStage(p.wg);
    if (!st) return p;
    const needs = st.objectives.some(o => o.kind === 'kill' && o.monster === type);
    if (!needs) return p;
    return { ...p, wg: { ...p.wg, kills: p.wg.kills + 1 } };
  });
  const wgCollect = () => setPlayer(p => ({ ...p, wg: { ...p.wg, collected: (p.wg.collected || 0) + 1 } }));
  const wgVisit = (loc) => setPlayer(p => (p.wg.locations.includes(loc) ? p : { ...p, wg: { ...p.wg, locations: [...p.wg.locations, loc] } }));
  const wgInteractObject = (obj) => setPlayer(p => (p.wg.objects.includes(obj) ? p : { ...p, wg: { ...p.wg, objects: [...p.wg.objects, obj] } }));
  const wgDefeatElite = () => setPlayer(p => ({ ...p, wg: { ...p.wg, elite: true } }));

  // Turn in the current stage at the NPC. Returns the outcome (read via a ref-like
  // pattern through state: stage advances, or region completes on stage 6).
  const wgTurnIn = () => setPlayer(p => {
    const st = currentStage(p.wg);
    if (!st || !isStageReady(st, p.wg)) return p;
    const next = p.wg.stage + 1;
    if (next <= 6) {
      // Advance to next stage; reset per-stage progress (keep explored locations).
      return {
        ...p,
        wg: { stage: next, kills: 0, collected: 0, locations: p.wg.locations, objects: [], elite: false },
      };
    }
    // Stage 6 complete → complete the training region + unlock WG 02.
    const r = regions.find(x => x.id === 'training');
    return {
      ...p,
      xp: p.xp + questXp,
      completed: p.completed.includes('training') ? p.completed : [...p.completed, 'training'],
      inventory: p.inventory.includes(r.item) ? p.inventory : [...p.inventory, r.item],
      wg: { stage: 7, kills: 0, collected: 0, locations: p.wg.locations, objects: [], elite: false },
      wg02Unlocked: true,
    };
  });

  const reset = () => { localStorage.removeItem(KEY); setPlayer({ ...defaultState }); };

  const isUnlocked = (regionId) => {
    if (regionId === 'final') return player.completed.length === regions.length;
    const i = regions.findIndex(r => r.id === regionId);
    return i === 0 || player.completed.includes(regions[i - 1].id);
  };

  const value = {
    player, start, completeQuest, collectScroll, completeFinal, updateSettings, reset, isUnlocked,
    wgStart, wgKill, wgCollect, wgVisit, wgInteractObject, wgDefeatElite, wgTurnIn,
    level: levelOf(player.xp),
    xpPct: (player.xp % xpPerLevel) / xpPerLevel * 100,
  };
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
export const useGame = () => useContext(GameContext);