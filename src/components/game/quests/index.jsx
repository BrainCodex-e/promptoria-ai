import React from 'react';
import QuestMachines from './QuestMachines';
import QuestTraining from './QuestTraining';
import QuestPrediction from './QuestPrediction';
import QuestPrompts from './QuestPrompts';
import QuestAcademy from './QuestAcademy';
import QuestCreative from './QuestCreative';
import QuestSafety from './QuestSafety';
import FinalChallenge from './FinalChallenge';

const map = {
  machines: QuestMachines, training: QuestTraining, prediction: QuestPrediction,
  prompts: QuestPrompts, academy: QuestAcademy, creative: QuestCreative, safety: QuestSafety,
  final: FinalChallenge,
};

export default function QuestRouter({ id, onClose, onComplete }) {
  const C = map[id];
  if (!C) return null;
  return <C id={id} onClose={onClose} onComplete={onComplete} />;
}