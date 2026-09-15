import React, { createContext, useContext, useState, useEffect } from 'react';
import { xpPerLevel, questXp, scrollXp, finalXp, regions } from '@/lib/gameData';
import { WG_EDU_QUESTS, currentGameplayObjective, EDU_QUEST_XP } from '@/lib/curriculum';
import { STAGES } from '@/lib/stages';

const GameContext = createContext(null);
const requestedTestAvatar = new URLSearchParams(location.search).get('testAvatar');
const testAvatar = ['wizard', 'elf', 'archer', 'dwarf'].includes(requestedTestAvatar) ? requestedTestAvatar : null;
const KEY = testAvatar ? `promptoria-test-${testAvatar}` : 'promptoria-v2';

const freshEdu = { questIndex: -1, stepIndex: 0, progress: { kills: 0, collected: 0, locations: [], objects: [], elite: false } };
const defaultState = {
  nickname: '', avatarId: 'wizard', xp: 0, completed: [], inventory: [], factItems: [], stageRewards: [],
  scrolls: [], finalDone: false, bossDone: false, settings: { muted: false, reducedMotion: false },
  edu: { ...freshEdu },
  knowledge: {},
};

function load() {
  // Explicit test links open every portal without overwriting the regular save.
  if (testAvatar) {
    return { ...defaultState, nickname: 'בדיקת משחק', avatarId: testAvatar, completed: STAGES.map(stage => stage.id) };
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    return {
      ...defaultState, ...saved,
      nickname: saved.nickname === 'שומר/ת הבינה' ? 'שומרי הבינה' : (saved.nickname || defaultState.nickname),
      edu: { ...defaultState.edu, ...(saved.edu || {}), progress: { ...defaultState.edu.progress, ...((saved.edu || {}).progress || {}) } },
      knowledge: { ...(saved.knowledge || {}) },
    };
  } catch { return { ...defaultState }; }
}
function levelOf(xp) { return Math.min(8, Math.floor(xp / xpPerLevel) + 1); }

export function GameProvider({ children }) {
  const [player, setPlayer] = useState(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(player)); }, [player]);

  const start = (avatarId) => setPlayer(p => ({ ...p, nickname: 'שומרי הבינה', avatarId }));
  const completeQuest = (id) => setPlayer(p => {
    if (p.completed.includes(id)) return p;
    const r = regions.find(x => x.id === id);
    return { ...p, xp: p.xp + questXp, completed: [...p.completed, id], inventory: [...p.inventory, r.item] };
  });
  // Stage progression. Stages aren't regions, so this only
  // records completion + XP — no region item lookup.
  const completeStage = (id) => setPlayer(p => {
    if (!id) return p;
    const reward = STAGES.find(stage => stage.id === id)?.reward;
    const completed = p.completed.includes(id);
    const hasReward = !reward || p.stageRewards.some(item => item.id === reward.id);
    if (completed && hasReward) return p;
    return { ...p, xp: p.xp + (completed ? 0 : questXp), completed: completed ? p.completed : [...p.completed, id], stageRewards: hasReward ? p.stageRewards : [...p.stageRewards, reward] };
  });
  const collectScroll = (id) => setPlayer(p => p.scrolls.includes(id) ? p : { ...p, xp: p.xp + scrollXp, scrolls: [...p.scrolls, id] });
  const collectFactItem = (item) => setPlayer(p => !item || p.factItems.some(saved => saved.id === item.id) ? p : { ...p, factItems: [...p.factItems, item] });
  const completeFinal = () => setPlayer(p => p.finalDone ? p : { ...p, xp: p.xp + finalXp, finalDone: true, inventory: [...p.inventory, 'אבן החוכמה'] });
  const completeBoss = () => setPlayer(p => p.bossDone ? p : { ...p, xp: p.xp + finalXp, bossDone: true, stageRewards: [...p.stageRewards, { id: 'truth-lens', icon: '🔍', name: 'עדשת האמת', description: 'פרס על בדיקת מקורות והבסת שומר ההזיות.' }] });
  const updateSettings = (s) => setPlayer(p => ({ ...p, settings: { ...p.settings, ...s } }));

  // ── Educational quest chain (Whispering Grove) ────────────────────────────
  const eduStart = () => setPlayer(p => (p.edu.questIndex >= 0 ? p : { ...p, edu: { questIndex: 0, stepIndex: 0, progress: { kills: 0, collected: 0, locations: [], objects: [], elite: false } } }));

  const eduSetKnowledge = (concept, state) => setPlayer(p => {
    if (!concept) return p;
    const cur = p.knowledge[concept];
    // Never downgrade a concept that's already further along.
    const order = ['notIntroduced', 'introduced', 'practiced', 'mastered'];
    if (cur && order.indexOf(cur) >= order.indexOf(state)) return p;
    return { ...p, knowledge: { ...p.knowledge, [concept]: state } };
  });

  const eduAdvance = () => setPlayer(p => {
    const q = WG_EDU_QUESTS[p.edu.questIndex];
    if (!q) return p;
    const nextStep = p.edu.stepIndex + 1;
    if (nextStep >= q.steps.length) return p;
    const nextIsGameplay = q.steps[nextStep].type === 'gameplay';
    return {
      ...p,
      edu: {
        ...p.edu,
        stepIndex: nextStep,
        progress: nextIsGameplay ? { kills: 0, collected: 0, locations: [], objects: [], elite: false } : p.edu.progress,
      },
    };
  });

  const _bump = (p, key) => ({ ...p, edu: { ...p.edu, progress: { ...p.edu.progress, [key]: (p.edu.progress[key] || 0) + 1 } } });
  const _push = (p, key, val) => (p.edu.progress[key].includes(val) ? p : { ...p, edu: { ...p.edu, progress: { ...p.edu.progress, [key]: [...p.edu.progress[key], val] } } });

  const eduGameplayKill = (type) => setPlayer(p => {
    const obj = currentGameplayObjective(p.edu);
    if (!obj || obj.kind !== 'kill' || obj.monster !== type) return p;
    return _bump(p, 'kills');
  });
  const eduGameplayCollect = () => setPlayer(p => {
    const obj = currentGameplayObjective(p.edu);
    if (!obj || obj.kind !== 'collect') return p;
    if ((p.edu.progress.collected || 0) >= obj.count) return p;
    return _bump(p, 'collected');
  });
  const eduGameplayVisit = (loc) => setPlayer(p => {
    const obj = currentGameplayObjective(p.edu);
    if (!obj || obj.kind !== 'reach' || obj.location !== loc) return p;
    return _push(p, 'locations', loc);
  });
  const eduGameplayInteract = (objId) => setPlayer(p => {
    const obj = currentGameplayObjective(p.edu);
    if (!obj || obj.kind !== 'interact' || obj.object !== objId) return p;
    return _push(p, 'objects', objId);
  });
  const eduGameplayDefeatElite = () => setPlayer(p => {
    const obj = currentGameplayObjective(p.edu);
    if (!obj || obj.kind !== 'elite') return p;
    return { ...p, edu: { ...p.edu, progress: { ...p.edu.progress, elite: true } } };
  });

  // Turn-in: award XP, master the quest's concepts, advance to the next quest
  // (or, after the last quest, complete the training region).
  const eduCompleteQuest = () => setPlayer(p => {
    const q = WG_EDU_QUESTS[p.edu.questIndex];
    if (!q) return p;
    const mastered = {};
    (q.masterConcepts || []).forEach(c => { mastered[c] = 'mastered'; });
    const nextIndex = p.edu.questIndex + 1;
    const base = {
      ...p,
      xp: p.xp + EDU_QUEST_XP,
      knowledge: { ...p.knowledge, ...mastered },
      edu: { questIndex: nextIndex, stepIndex: 0, progress: { kills: 0, collected: 0, locations: [], objects: [], elite: false } },
    };
    if (nextIndex >= WG_EDU_QUESTS.length) {
      const r = regions.find(x => x.id === 'training');
      return {
        ...base,
        completed: p.completed.includes('training') ? p.completed : [...p.completed, 'training'],
        inventory: p.inventory.includes(r.item) ? p.inventory : [...p.inventory, r.item],
      };
    }
    return base;
  });

  const reset = () => { localStorage.removeItem(KEY); setPlayer({ ...defaultState, edu: { ...freshEdu }, knowledge: {} }); };

  const isUnlocked = (regionId) => {
    if (regionId === 'final') return player.completed.length === regions.length;
    const i = regions.findIndex(r => r.id === regionId);
    return i === 0 || player.completed.includes(regions[i - 1].id);
  };

  const value = {
    player, start, completeQuest, completeStage, collectScroll, collectFactItem, completeFinal, completeBoss, updateSettings, reset, isUnlocked,
    eduStart, eduSetKnowledge, eduAdvance, eduCompleteQuest,
    eduGameplayKill, eduGameplayCollect, eduGameplayVisit, eduGameplayInteract, eduGameplayDefeatElite,
    level: levelOf(player.xp),
    xpPct: (player.xp % xpPerLevel) / xpPerLevel * 100,
  };
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
export const useGame = () => useContext(GameContext);
