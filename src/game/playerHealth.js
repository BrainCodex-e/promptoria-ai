import { gameEvents } from './gameEvents.js';

export function nextHealth(current, damage = 1) {
  return Math.max(0, current - Math.max(0, damage));
}

export function setupPlayerHealth(scene, stageId) {
  const assisted = !!scene.registry.get(`assist:${stageId}`);
  scene.playerHealth = { current: assisted ? 5 : 3, max: assisted ? 5 : 3, hurtUntil: 0, assisted };
  scene.healthText = scene.add.text(scene.player.x, scene.player.y - 142, '', {
    fontSize: '16px', fontFamily: 'Arial', color: '#fb7185', stroke: '#3f0712', strokeThickness: 4,
  }).setOrigin(0.5).setDepth(100);
  emitHealth(scene);
}

export function syncPlayerHealth(scene) {
  if (!scene.healthText || !scene.playerHealth) return;
  scene.healthText.setPosition(scene.player.x, scene.player.y - 142);
  scene.healthText.setText('♥'.repeat(scene.playerHealth.current) + '♡'.repeat(scene.playerHealth.max - scene.playerHealth.current));
}

export function damagePlayer(scene, sourceX, respawn = null) {
  const health = scene.playerHealth;
  if (!health || scene.locked || scene.time.now < health.hurtUntil) return false;
  health.current = nextHealth(health.current);
  health.hurtUntil = scene.time.now + 900;
  emitHealth(scene);
  scene._playBlip?.(150);
  scene.player.setTintFill(0xfb7185).setVelocity(sourceX < scene.player.x ? 220 : -220, -260);
  scene.time.delayedCall(180, () => scene.player?.clearTint());
  if (!scene.reducedMotion) scene.cameras.main.shake(120, 0.006);

  if (health.current === 0) {
    scene.locked = true;
    scene.physics.pause();
    const lossesKey = `losses:${scene.regionId}`;
    const losses = (scene.registry.get(lossesKey) || 0) + 1;
    scene.registry.set(lossesKey, losses);
    gameEvents.emit('roomDefeated', { stageId: scene.regionId, losses, assistAvailable: losses >= 2 });
  } else if (respawn) {
    scene.time.delayedCall(220, () => scene.player?.setPosition(respawn.x, respawn.y).setVelocity(0, 0));
  }
  return true;
}

function emitHealth(scene) {
  syncPlayerHealth(scene);
  gameEvents.emit('playerHealth', { ...scene.playerHealth, stageId: scene.regionId });
}
