import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import TownScene from './scenes/TownScene';
import RegionScene from './scenes/RegionScene';
import MapScene from './scenes/MapScene';
import { avatars } from '@/lib/gameData';

export default function PhaserGame({ progress, avatarId, paused, muted, reducedMotion }) {
  const ref = useRef(null);
  const gameRef = useRef(null);
  useEffect(() => {
    const avatar = avatars.find(a => a.id === avatarId) || avatars[0];
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: ref.current,
      backgroundColor: '#7dd3fc',
      pixelArt: true,
      roundPixels: true,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: 1280, height: 720 },
      physics: { default: 'arcade', arcade: { gravity: { y: 900 }, debug: false } },
      scene: [],
    });
    game.scene.add('Boot', BootScene, false);
    game.scene.add('Town', TownScene, false);
    game.scene.add('Region', RegionScene, false);
    game.scene.add('Map', MapScene, false);
    game.registry.set('initData', { avatar, progress });
    game.scene.start('Boot');
    gameRef.current = game;
    return () => { game.destroy(true); gameRef.current = null; };
  }, []);
  useEffect(() => {
    const game = gameRef.current; if (!game) return;
    const name = game.registry.get('activeScene') || 'Town';
    const s = game.scene.getScene(name);
    if (s) { s.progress = progress; if (s.updatePortalStates) s.updatePortalStates(); }
  }, [progress]);
  useEffect(() => {
    const game = gameRef.current; if (!game) return;
    const name = game.registry.get('activeScene') || 'Town';
    const s = game.scene.getScene(name);
    if (s && s.scene.isActive()) { if (paused) s.scene.pause(); else s.scene.resume(); }
  }, [paused]);
  useEffect(() => {
    const game = gameRef.current; if (!game) return;
    ['Town', 'Region', 'Map'].forEach(n => { const s = game.scene.getScene(n); if (s) s.muted = muted; });
  }, [muted]);
  useEffect(() => {
    const game = gameRef.current; if (!game) return;
    ['Town', 'Region', 'Map'].forEach(n => { const s = game.scene.getScene(n); if (s) s.reducedMotion = reducedMotion; });
  }, [reducedMotion]);
  return <div ref={ref} className="phaser-root" aria-hidden="true" />;
}