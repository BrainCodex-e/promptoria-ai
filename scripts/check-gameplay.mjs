import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ASSETS } from '../src/game/assetUrls.js';
import { Bus, gameEvents } from '../src/game/gameEvents.js';
import { attackReachFor, attackStyleFor, bossAttackConnects, defineCharacterAnimations, facePlayer, setPlayerCrouching } from '../src/game/playerCharacter.js';
import { canOfferAssist, maxHealthFor, nextHealth } from '../src/game/playerHealth.js';
import { continueRegionScene, retryRegionScene, shouldOpenStage4Lab, startBossScene } from '../src/game/regionFlow.js';
import { input, resetInput } from '../src/game/inputState.js';
import { BOSS_CLAIMS, FINAL_BOSS, STAGES, STAGE1_AI_FACTS, STAGE1_FACT_ITEMS, STAGE1_QUESTION_POOL, STAGE3_FOLLOW_UPS, STAGE3_RAG_FRAGMENTS, STAGE4_BRIEFS, STAGE5_REVIEW, STAGE6_TASKS, arrangeBossSources, bossStatus, createAutomationSequence, isStage1QuizAnswerCorrect, isStage5ReviewAnswerCorrect, isStage6PlacementCorrect, matchesAutomationSequence, matchesRagMethod, pickStage1Questions, pickStage3FollowUp, shuffleStage5Review, shuffleStage6Tasks, stage4ResultFor, stage6GateForPosition, stageStatus, withCompletedStage } from '../src/lib/stages.js';

const bus = new Bus();
for (const [name, asset] of Object.entries(ASSETS).filter(([, asset]) => asset.startsWith('/'))) {
  assert.equal(existsSync(`public${asset}`), true, `${name} points to a missing local asset`);
}
Object.keys(input).forEach(key => { input[key] = true; });
resetInput();
assert.equal(Object.values(input).every(value => value === false), true, 'scene changes and lost touches must clear every shared input');
let delivered = false;
bus.on('missionStart', () => { throw new Error('stale scene'); });
bus.on('missionStart', () => { delivered = true; });
const originalError = console.error;
console.error = () => {};
bus.emit('missionStart', { stageId: 'stage2' });
console.error = originalError;
assert.equal(delivered, true, 'a stale scene must not block the current mission listener');

const flowCalls = [];
const flowScene = {
  regionId: 'stage1', isBoss: false, avatar: { id: 'wizard' }, progress: { completed: [] }, locked: true,
  registry: { set: (...args) => flowCalls.push(['registry', ...args]) },
  scene: {
    isActive: () => false, isPaused: () => true,
    resume: () => flowCalls.push(['resume']),
    start: (...args) => flowCalls.push(['start', ...args]),
    restart: (...args) => flowCalls.push(['restart', ...args]),
  },
};
assert.equal(continueRegionScene(flowScene), true, 'Continue must work while the completed Region scene is paused');
assert.equal(flowCalls.some(call => call[0] === 'start' && call[1] === 'Town' && call[2].progress.completed.includes('stage1')), true, 'Continue must return to Town with Stage 1 completed');
assert.equal(retryRegionScene({ ...flowScene, regionId: 'stage3' }, { stageId: 'stage3', assisted: false }), true, 'Stage 3 retry must restart a paused Region scene');
assert.equal(flowCalls.some(call => call[0] === 'restart' && call[1].regionId === 'stage3'), true, 'Retry must rebuild Stage 3 from its initial state');
let bossStarts = 0;
const bossScene = { ...flowScene, isBoss: true, bossStarted: false, startBossFight: () => { bossStarts++; } };
assert.equal(startBossScene(bossScene), true, 'the paused boss must start only after the instruction button');
assert.equal(bossStarts, 1, 'the instruction button must start the boss fight once');
bossScene.bossStarted = true;
assert.equal(startBossScene(bossScene), false, 'the boss fight must not start twice');
assert.equal(nextHealth(3), 2, 'damage must remove one heart');
assert.equal(nextHealth(0), 0, 'health must never become negative');
assert.equal(maxHealthFor(false), 3, 'standard mode must use three hearts');
assert.equal(maxHealthFor(true), 5, 'assistance mode must use five hearts');
assert.equal(canOfferAssist(1), false, 'assistance must stay hidden after one defeat');
assert.equal(canOfferAssist(2), true, 'assistance must appear after two defeats');

const reloadedEvents = (await import('../src/game/gameEvents.js?hmr-check')).gameEvents;
assert.equal(reloadedEvents, gameEvents, 'hot reload must keep one shared event bus');

let openedStage = null;
bus.on('stageConsole', d => { openedStage = d.stageId; });
bus.emit('stageConsole', { stageId: 'stage2' });
assert.equal(openedStage, 'stage2', 'the console event must identify the puzzle that should open');
for (const avatarId of ['wizard', 'elf', 'archer', 'dwarf']) {
  assert.equal(shouldOpenStage4Lab('stage4', false, { avatarId, x: 920 }, 1000), true, `Stage 4 must open for ${avatarId}`);
}
assert.equal(shouldOpenStage4Lab('stage4', true, { avatarId: 'wizard', x: 920 }, 1000), false, 'Stage 4 must not repeatedly reopen the lab');
assert.equal(shouldOpenStage4Lab('stage3', false, { avatarId: 'wizard', x: 920 }, 1000), false, 'other console stages must keep their normal interaction flow');

const returnedProgress = withCompletedStage({ completed: ['stage1'] }, 'stage2');
assert.equal(stageStatus(returnedProgress.completed, 'stage3'), 'available', 'completing Stage 2 must unlock Stage 3 immediately');
assert.equal(stageStatus(['stage1', 'stage2', 'stage3', 'stage4'], 'stage5'), 'available', 'old saves that completed Stage 4 must unlock Stage 5');
const automationSequence = createAutomationSequence(() => 0);
assert.deepEqual(automationSequence, [0, 1, 0, 2], 'Stage 2 should generate a readable A-B-A-C pattern');
assert.equal(automationSequence.length, 4, 'the Stage 2 chest code must always contain exactly four digits');
assert.equal(matchesAutomationSequence('1213', automationSequence), true, 'the Stage 2 chest must accept the generated pattern');
assert.equal(matchesAutomationSequence('1234', automationSequence), false, 'the Stage 2 chest must reject a wrong pattern');
assert.equal(STAGE3_RAG_FRAGMENTS.length, 3, 'the Stage 3 jump quest needs all three RAG fragments');
assert.equal(matchesRagMethod('rag'), true, 'the Stage 3 console must accept the method assembled from the fragments');
assert.equal(matchesRagMethod('AI'), false, 'the Stage 3 console must reject an unrelated answer');
assert.equal(STAGE3_FOLLOW_UPS.length >= 5, true, 'Stage 3 needs a replayable follow-up pool');
assert.equal(STAGE3_FOLLOW_UPS.every(question => question.options.includes(question.answer)), true, 'every RAG follow-up answer must appear in its options');
assert.notEqual(pickStage3FollowUp(() => 0), pickStage3FollowUp(() => 0.99), 'different Stage 3 runs should be able to ask different questions');
assert.equal(STAGES.find(stage => stage.id === 'stage2').reward.id, 'automation-charm', 'the Stage 2 chest needs a persistent prize');
assert.equal(STAGES.every(stage => !/[A-Z]/.test(`${stage.title} ${stage.subtitle}`)), true, 'hub stage titles must stay Hebrew-only so Phaser does not scramble bidirectional text');
assert.equal([...STAGES, FINAL_BOSS].every(stage => stage.rule?.length >= 40), true, 'every activity must teach an actionable rule before and during play');
assert.equal(STAGE4_BRIEFS.length, 2, 'Stage 4 needs two replayable creative briefs');
for (const brief of STAGE4_BRIEFS) {
  assert.equal(brief.candidates.length, 5, `${brief.id} needs one correct result and four mistake results`);
  assert.equal(brief.candidates.filter(candidate => candidate.correct).length, 1, `${brief.id} needs exactly one best match`);
  assert.equal(brief.candidates.every(candidate => existsSync(`public${candidate.src}`)), true, `${brief.id} contains a missing result image`);
  assert.deepEqual(brief.candidates.filter(candidate => candidate.misses).map(candidate => candidate.misses).sort(), ['audience', 'details', 'goal', 'style'], `${brief.id} needs a result for every vague prompt part`);
  const precise = Object.fromEntries(brief.parts.map(part => [part.id, { precise: true }]));
  assert.equal(stage4ResultFor(brief, precise, () => 0).correct, true, 'a precise prompt must create the correct result');
  assert.equal(stage4ResultFor(brief, { ...precise, style: { precise: false } }, () => 0).misses, 'style', 'a vague style must create the style-mismatch result');
  assert.ok(['goal', 'audience'].includes(stage4ResultFor(brief, { ...precise, goal: { precise: false }, audience: { precise: false } }, () => 0).misses), 'multiple vague parts must create a relevant randomized mistake result');
}
assert.equal(STAGE5_REVIEW.length, 3, 'Stage 5 must teach AI role, human role, and daily-life transfer');
assert.equal(STAGE5_REVIEW.every(question => question.options.includes(question.answer)), true, 'every Stage 5 review answer must appear in its options');
assert.equal(isStage5ReviewAnswerCorrect(STAGE5_REVIEW[0], STAGE5_REVIEW[0].answer), true, 'Stage 5 must accept the AI analysis role');
assert.equal(isStage5ReviewAnswerCorrect(STAGE5_REVIEW[1], 'לציית בלי לבדוק'), false, 'Stage 5 must reject blind trust in AI');
const shuffledStage5 = shuffleStage5Review(() => 0);
assert.deepEqual(shuffledStage5.map(question => question.options.indexOf(question.answer)).sort(), [0, 1, 2], 'Stage 5 correct answers must rotate across all three positions');
assert.equal(STAGE6_TASKS.length, 6, 'Stage 6 needs six physical task crystals');
assert.deepEqual(shuffleStage6Tasks(() => 0).map(task => task.id).sort(), STAGE6_TASKS.map(task => task.id).sort(), 'Stage 6 randomization must preserve every task');
assert.equal(shuffleStage6Tasks(() => 0).every((task, index, tasks) => index === 0 || task.gate !== tasks[index - 1].gate), true, 'Stage 6 task types must alternate instead of revealing a positional answer');
assert.equal(STAGE6_TASKS.filter(task => task.gate === 'ai').length, 3, 'Stage 6 needs three AI-help tasks');
assert.equal(STAGE6_TASKS.filter(task => task.gate === 'human').length, 3, 'Stage 6 needs three human-decision tasks');
assert.equal(isStage6PlacementCorrect(STAGE6_TASKS[0], 'ai'), true, 'an AI-help task must accept the AI gate');
assert.equal(isStage6PlacementCorrect(STAGE6_TASKS[3], 'ai'), false, 'a human-decision task must reject the AI gate');
assert.equal(stage6GateForPosition(300), 'ai', 'walking through the left gate must submit without a proximity event');
assert.equal(stage6GateForPosition(900), null, 'the arena center must not submit a carried crystal');
assert.equal(stage6GateForPosition(1500), 'human', 'walking through the right gate must submit without a proximity event');
assert.equal(BOSS_CLAIMS.length >= 6, true, 'the boss needs a pool of at least six claims');
for (const claim of BOSS_CLAIMS) {
  assert.equal(claim.sources.length, 3, 'each boss claim needs three evidence pedestals');
  assert.equal(claim.sources.filter(source => source[1]).length, 1, 'each boss claim needs exactly one trustworthy source');
  assert.equal(typeof claim.verdict, 'string', 'each boss claim must reveal what the evidence verified');
  assert.equal(claim.claim.endsWith('?'), true, 'each boss prompt must be a clear question for children');
  assert.equal(claim.sources.every(([text]) => text.length <= 50), true, 'boss choices must stay short enough to scan during combat');
}
assert.deepEqual([0, 1, 2].map(index => arrangeBossSources(BOSS_CLAIMS[0].sources, index, () => 0).findIndex(source => source[1])), [0, 1, 2], 'boss sources must support a different correct position in every phase');
assert.equal(bossStatus(STAGES.map(stage => stage.id), false), 'available', 'the boss gate unlocks only after all six stages');
assert.equal(bossStatus(STAGES.slice(0, 5).map(stage => stage.id), false), 'locked', 'an incomplete save must keep the boss gate hidden');
assert.equal(bossStatus(STAGES.map(stage => stage.id), true), 'completed', 'bossDone must persist the victory state');
assert.equal(STAGE1_AI_FACTS.length, 5, 'each Stage 1 creature needs one AI fact drop');
assert.equal(new Set(STAGE1_AI_FACTS).size, 5, 'Stage 1 fact drops must teach five different facts');
assert.equal(STAGE1_FACT_ITEMS.length, STAGE1_AI_FACTS.length, 'every AI fact needs a backpack item');
assert.equal(STAGE1_QUESTION_POOL.length >= 20, true, 'Stage 1 needs a large replayable question pool');
assert.equal(new Set(STAGE1_QUESTION_POOL.map(question => question.id)).size, STAGE1_QUESTION_POOL.length, 'Stage 1 question IDs must be unique');
assert.equal(STAGE1_QUESTION_POOL.every(question => question.options.includes(question.answer)), true, 'every Stage 1 answer must appear in its options');
const pickedQuestions = pickStage1Questions(3, () => 0.25);
assert.equal(pickedQuestions.length, 3, 'Stage 1 must ask three questions');
assert.equal(new Set(pickedQuestions.map(question => question.id)).size, 3, 'Stage 1 must not repeat a question in one run');
assert.ok(STAGE1_QUESTION_POOL.length > pickedQuestions.length, 'Stage 1 needs a larger pool so runs can differ');
assert.notDeepEqual(pickStage1Questions(3, () => 0).map(question => question.id), pickStage1Questions(3, () => 0.99).map(question => question.id), 'different runs should produce different Stage 1 questions');
assert.equal(isStage1QuizAnswerCorrect(pickedQuestions[0], pickedQuestions[0].answer), true, 'the Stage 1 quiz must accept the stored answer');
assert.equal(isStage1QuizAnswerCorrect(pickedQuestions[0], 'wrong'), false, 'the Stage 1 quiz must reject a wrong answer');

for (const [avatarId, direction, expectedFlip] of [
  ['wizard', 1, true], ['elf', 1, true], ['dwarf', 1, true], ['archer', 1, false],
  ['wizard', -1, false], ['archer', -1, true],
]) {
  const player = { avatarId, flipX: false };
  facePlayer(player, direction);
  assert.equal(player.flipX, expectedFlip, `${avatarId} faces the wrong direction`);
}

assert.deepEqual(['wizard', 'elf', 'archer', 'dwarf'].map(attackStyleFor), ['magic', 'sword', 'arrow', 'axe'], 'each character needs a distinct attack effect');
assert.equal(attackReachFor('wizard') > attackReachFor('elf'), true, 'mage attacks must reach farther than melee attacks');
assert.equal(attackReachFor('archer') > attackReachFor('wizard'), true, 'archer arrows must have the longest reach');
assert.equal(attackReachFor('dwarf') >= 140, true, 'dwarf axe attacks need practical melee reach');
assert.equal(attackReachFor('elf') >= 130, true, 'warrior sword attacks need practical melee reach');
assert.equal(bossAttackConnects('elf', 1140, 1470, 1), true, 'melee classes must hit the visible front edge of the boss');
assert.equal(bossAttackConnects('wizard', 1050, 1470, 1), true, 'mage attacks must hit the boss from a safe range');
assert.equal(bossAttackConnects('archer', 1000, 1470, 1), true, 'archer attacks must hit the boss from the longest range');
assert.equal(bossAttackConnects('elf', 1100, 1470, 1), true, 'melee classes must hit from the rightmost source board');
assert.equal(bossAttackConnects('elf', 1670, 1470), true, 'boss attacks must connect from either side at close range');
const crouchLayer = { baseScale: { x: 2, y: 2 }, setScale(x, y) { this.scale = [x, y]; return this; } };
const crouchPlayer = {
  baseScale: { x: 2, y: 2 }, bodyOffsetX: 26, characterLayers: [crouchLayer],
  setScale(x, y) { this.scale = [x, y]; return this; },
  body: { setSize(width, height) { this.size = [width, height]; return this; }, setOffset(x, y) { this.offset = [x, y]; return this; } },
};
setPlayerCrouching(crouchPlayer, true);
assert.deepEqual(crouchPlayer.body.size, [28, 34], 'crouching must shrink the damage body');
assert.deepEqual(crouchLayer.scale, [2, 1.36], 'the safe brace pose must stay upright and visibly duck');
setPlayerCrouching(crouchPlayer, false);
assert.deepEqual(crouchPlayer.body.size, [28, 64], 'standing must restore the normal damage body');
const characterAnimations = [];
defineCharacterAnimations({ anims: { exists: () => false, generateFrameNumbers: (texture, config) => ({ texture, ...config }), create: config => characterAnimations.push(config) } });
assert.equal(characterAnimations.some(animation => animation.key === 'hero_mage_body-crouch' && animation.start === 0 && animation.end === 0), true, 'layered characters must use the neutral crouch frame');
assert.equal(characterAnimations.some(animation => animation.key === 'hero_archer-crouch' && animation.start === 0 && animation.end === 0), true, 'the archer must use the neutral crouch frame');

console.log('Gameplay event delivery and avatar facing checks passed.');
