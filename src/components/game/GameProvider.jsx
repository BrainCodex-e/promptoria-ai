import React,{createContext,useContext,useState} from 'react';
import {base44} from '@/api/base44Client';
import {regions} from '@/lib/gameData';
const GameContext=createContext(null);
const initial={nickname:'',avatar:'🧙',xp:0,completed:[],inventory:[],recordId:null};
export function GameProvider({children}){
 const [player,setPlayer]=useState(()=>JSON.parse(localStorage.getItem('promptoria-player')||'null')||initial);
 const save=(next)=>{setPlayer(next);localStorage.setItem('promptoria-player',JSON.stringify(next));if(next.recordId) base44.entities.PlayerProgress.update(next.recordId,{nickname:next.nickname,avatar:next.avatar,xp:next.xp,current_region:next.completed.at(-1)||'town',completed_quests:next.completed,inventory:next.inventory});};
 const start=async(nickname,avatar)=>{const data={nickname,avatar,xp:0,current_region:'town',completed_quests:[],inventory:[]};const row=await base44.entities.PlayerProgress.create(data);save({...initial,nickname,avatar,recordId:row.id});};
 const complete=async(id)=>{if(player.completed.includes(id))return;const r=regions.find(x=>x.id===id);const next={...player,xp:player.xp+120,completed:[...player.completed,id],inventory:[...player.inventory,r.item]};save(next);await base44.entities.QuestProgress.create({quest_id:id,status:'completed',score:100,attempts:1});await base44.entities.EarnedBadge.create({badge_id:id,title:r.badge,region:r.name,earned_at:new Date().toISOString()});};
 return <GameContext.Provider value={{player,start,complete}}>{children}</GameContext.Provider>;
}
export const useGame=()=>useContext(GameContext);