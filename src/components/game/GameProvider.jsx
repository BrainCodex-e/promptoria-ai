import React, { createContext, useContext, useState, useEffect } from 'react';
import { xpPerLevel, questXp, scrollXp, finalXp, regions } from '@/lib/gameData';

const GameContext = createContext(null);
const KEY = 'promptoria-v2';
const defaultState = {
  nickname: '', avatarId: 'wizard', xp: 0, completed: [], inventory: [],
  scrolls: [], finalDone: false, settings: { muted: false, reducedMotion: false },
};

function load() {
  try { return { ...defaultState, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return { ...defaultState }; }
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
  const reset = () => { localStorage.removeItem(KEY); setPlayer({ ...defaultState }); };

  const isUnlocked = (regionId) => {
    if (regionId === 'final') return player.completed.length === regions.length;
    const i = regions.findIndex(r => r.id === regionId);
    return i === 0 || player.completed.includes(regions[i - 1].id);
  };

  const value = {
    player, start, completeQuest, collectScroll, completeFinal, updateSettings, reset, isUnlocked,
    level: levelOf(player.xp),
    xpPct: (player.xp % xpPerLevel) / xpPerLevel * 100,
  };
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
export const useGame = () => useContext(GameContext);