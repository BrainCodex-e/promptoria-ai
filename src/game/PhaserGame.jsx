import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import BootScene from '../scenes/BootScene';
import TownScene from '../scenes/TownScene';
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
    game.registry.set('initData', { avatar, progress });
    game.scene.start('Boot');
    gameRef.current = game;
    return () => { game.destroy(true); gameRef.current = null; };
  }, []);
  useEffect(() => { const s = gameRef.current?.scene.getScene('Town'); if (s) { s.progress = progress; s.updatePortalStates(); } }, [progress]);
  useEffect(() => { const s = gameRef.current?.scene.getScene('Town'); if (!s) return; if (paused) s.scene.pause(); else s.scene.resume(); }, [paused]);
  useEffect(() => { const s = gameRef.current?.scene.getScene('Town'); if (s) s.muted = muted; }, [muted]);
  useEffect(() => { const s = gameRef.current?.scene.getScene('Town'); if (s) s.reducedMotion = reducedMotion; }, [reducedMotion]);
  return <div ref={ref} className="phaser-root" aria-hidden="true" />;
}