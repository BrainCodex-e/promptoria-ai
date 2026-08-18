import assert from 'node:assert/strict';
import { Bus } from '../src/game/gameEvents.js';
import { facePlayer } from '../src/game/playerCharacter.js';

const bus = new Bus();
let delivered = false;
bus.on('missionStart', () => { throw new Error('stale scene'); });
bus.on('missionStart', () => { delivered = true; });
const originalError = console.error;
console.error = () => {};
bus.emit('missionStart', { stageId: 'stage2' });
console.error = originalError;
assert.equal(delivered, true, 'a stale scene must not block the current mission listener');

for (const [avatarId, direction, expectedFlip] of [
  ['wizard', 1, true], ['elf', 1, true], ['dwarf', 1, true], ['archer', 1, true],
  ['wizard', -1, false], ['archer', -1, false],
]) {
  const player = { avatarId, flipX: false };
  facePlayer(player, direction);
  assert.equal(player.flipX, expectedFlip, `${avatarId} faces the wrong direction`);
}

console.log('Gameplay event delivery and avatar facing checks passed.');
