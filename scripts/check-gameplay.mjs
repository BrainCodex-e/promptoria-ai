import assert from 'node:assert/strict';
import { Bus, gameEvents } from '../src/game/gameEvents.js';
import { facePlayer } from '../src/game/playerCharacter.js';
import { AUTOMATION_SEQUENCE, STAGE1_AI_FACTS, STAGE1_FACT_ITEMS, isStage1QuizAnswerCorrect, matchesArchiveCode, matchesAutomationSequence, stageStatus, withCompletedStage } from '../src/lib/stages.js';

const bus = new Bus();
let delivered = false;
bus.on('missionStart', () => { throw new Error('stale scene'); });
bus.on('missionStart', () => { delivered = true; });
const originalError = console.error;
console.error = () => {};
bus.emit('missionStart', { stageId: 'stage2' });
console.error = originalError;
assert.equal(delivered, true, 'a stale scene must not block the current mission listener');

const reloadedEvents = (await import('../src/game/gameEvents.js?hmr-check')).gameEvents;
assert.equal(reloadedEvents, gameEvents, 'hot reload must keep one shared event bus');

let openedStage = null;
bus.on('stageConsole', d => { openedStage = d.stageId; });
bus.emit('stageConsole', { stageId: 'stage2' });
assert.equal(openedStage, 'stage2', 'the console event must identify the puzzle that should open');

const returnedProgress = withCompletedStage({ completed: ['stage1'] }, 'stage2');
assert.equal(stageStatus(returnedProgress.completed, 'stage3'), 'available', 'completing Stage 2 must unlock Stage 3 immediately');
assert.deepEqual(AUTOMATION_SEQUENCE, [0, 2, 0, 4], 'Stage 2 should use the non-trivial 1, 3, 1, 5 pattern');
assert.equal(matchesAutomationSequence('1315'), true, 'the Stage 2 chest must accept the observed pattern');
assert.equal(matchesAutomationSequence('1234'), false, 'the Stage 2 chest must reject a wrong pattern');
assert.equal(matchesArchiveCode('4-7-2'), true, 'the Stage 3 console must accept the code recovered from the archive');
assert.equal(matchesArchiveCode('220'), false, 'the Stage 3 console must reject an unrelated number from another record');
assert.equal(STAGE1_AI_FACTS.length, 5, 'each Stage 1 creature needs one AI fact drop');
assert.equal(new Set(STAGE1_AI_FACTS).size, 5, 'Stage 1 fact drops must teach five different facts');
assert.equal(STAGE1_FACT_ITEMS.length, STAGE1_AI_FACTS.length, 'every AI fact needs a backpack item');
assert.equal(isStage1QuizAnswerCorrect('verify'), true, 'the Stage 1 quiz must accept source verification');
assert.equal(isStage1QuizAnswerCorrect('trust'), false, 'the Stage 1 quiz must reject blind trust');

for (const [avatarId, direction, expectedFlip] of [
  ['wizard', 1, true], ['elf', 1, true], ['dwarf', 1, true], ['archer', 1, false],
  ['wizard', -1, false], ['archer', -1, true],
]) {
  const player = { avatarId, flipX: false };
  facePlayer(player, direction);
  assert.equal(player.flipX, expectedFlip, `${avatarId} faces the wrong direction`);
}

console.log('Gameplay event delivery and avatar facing checks passed.');
