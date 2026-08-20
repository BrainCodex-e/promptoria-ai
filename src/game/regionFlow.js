import { withCompletedStage } from '../lib/stages.js';

function isLive(scene) {
  return !!scene?.scene && (scene.scene.isActive() || scene.scene.isPaused());
}

export function continueRegionScene(scene) {
  if (!isLive(scene)) return false;
  scene.locked = false;
  if (scene.scene.isPaused()) scene.scene.resume();
  const progress = scene.isBoss ? { ...scene.progress, bossDone: true } : withCompletedStage(scene.progress, scene.regionId);
  scene.scene.start('Town', { avatar: scene.avatar, progress, fromRegion: scene.regionId });
  return true;
}

export function retryRegionScene(scene, request) {
  if (!isLive(scene) || request?.stageId !== scene.regionId) return false;
  scene.registry.set(`assist:${scene.regionId}`, !!request.assisted);
  scene.retrying = true;
  if (scene.scene.isPaused()) scene.scene.resume();
  scene.scene.restart({ regionId: scene.regionId, avatar: scene.avatar, progress: scene.progress });
  return true;
}

export function startBossScene(scene) {
  if (!isLive(scene) || !scene.isBoss || scene.bossStarted) return false;
  if (scene.scene.isPaused()) scene.scene.resume();
  scene.startBossFight();
  return true;
}

export function shouldOpenStage4Lab(regionId, opened, player, consoleX) {
  return regionId === 'stage4' && !opened && Math.abs(player?.x - consoleX) < 90;
}
