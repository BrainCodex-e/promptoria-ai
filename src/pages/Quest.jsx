import React from 'react';
import {Navigate,useParams} from 'react-router-dom';
import {regions} from '@/lib/gameData';
import {useGame} from '@/components/game/GameProvider';
import QuestMachines from '@/components/game/QuestMachines';
import QuestTraining from '@/components/game/QuestTraining';
import QuestPrediction from '@/components/game/QuestPrediction';
export default function Quest(){const {id}=useParams(),{player}=useGame(),idx=regions.findIndex(r=>r.id===id),open=idx===0||player.completed.includes(regions[idx-1]?.id);if(idx<0||idx>2||!open)return <Navigate to="/" replace/>;const C=[QuestMachines,QuestTraining,QuestPrediction][idx];return <C/>}