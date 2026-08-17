import assert from 'node:assert/strict';
import { STAGE1_SCENARIOS, isStage1AnswerCorrect } from '../src/lib/stage1Lesson.js';

assert.equal(STAGE1_SCENARIOS.length, 3);
for (const scenario of STAGE1_SCENARIOS) {
  assert.equal(isStage1AnswerCorrect(scenario.id, scenario.answer), true);
  assert.equal(isStage1AnswerCorrect(scenario.id, 'wrong-tool'), false);
}
console.log('Stage 1 tool-choice lesson: OK');
