const SHEET_LAYERS = {
  wizard: ['hero_mage_body', 'hero_mage_pants', 'hero_warrior_skirt', 'hero_mage_shirt', 'hero_mage_hair', 'hero_mage_hat'],
  elf: ['hero_warrior_shield', 'hero_warrior_body', 'hero_warrior_boots', 'hero_warrior_skirt', 'hero_warrior_sleeves', 'hero_warrior_armor', 'hero_warrior_sword', 'hero_warrior_hair'],
  dwarf: ['hero_dwarf_body', 'hero_dwarf_boots', 'hero_dwarf_pants', 'hero_dwarf_shirt', 'hero_dwarf_axe', 'hero_dwarf_hair'],
};

const STATES = {
  idle:  { start: 0,  end: 4,  frameRate: 8,  repeat: -1 },
  run:   { start: 20, end: 27, frameRate: 10, repeat: -1 },
  jump:  { start: 30, end: 33, frameRate: 10, repeat: 0 },
  climb: { start: 10, end: 17, frameRate: 6,  repeat: -1 },
  crouch: { start: 0, end: 0, frameRate: 1, repeat: 0 },
  attack: { start: 50, end: 55, frameRate: 16, repeat: 0 },
};

export const CHARACTER_ASSETS = {
  hero_mage_body: '/assets/characters/mage-body.png',
  hero_mage_pants: '/assets/characters/mage-pants.png',
  hero_mage_shirt: '/assets/characters/mage-shirt.png',
  hero_mage_hair: '/assets/characters/mage-hair-male.png',
  hero_mage_hat: '/assets/characters/mage-hat.png',
  hero_warrior_shield: '/assets/characters/warrior-shield.png',
  hero_warrior_body: '/assets/characters/warrior-body.png',
  hero_warrior_boots: '/assets/characters/warrior-boots.png',
  hero_warrior_skirt: '/assets/characters/warrior-skirt.png',
  hero_warrior_sleeves: '/assets/characters/warrior-sleeves.png',
  hero_warrior_armor: '/assets/characters/warrior-armor.png',
  hero_warrior_sword: '/assets/characters/warrior-sword.png',
  hero_warrior_hair: '/assets/characters/warrior-hair.png',
  hero_archer: '/assets/characters/archer.png',
  hero_dwarf_body: '/assets/characters/dwarf-body.png',
  hero_dwarf_boots: '/assets/characters/dwarf-boots.png',
  hero_dwarf_pants: '/assets/characters/dwarf-pants.png',
  hero_dwarf_shirt: '/assets/characters/dwarf-shirt.png',
  hero_dwarf_axe: '/assets/characters/dwarf-axe.png',
  hero_dwarf_hair: '/assets/characters/dwarf-hair.png',
};

export function defineCharacterAnimations(scene) {
  Object.keys(CHARACTER_ASSETS).filter(key => key !== 'hero_archer').forEach(texture => {
    Object.entries(STATES).forEach(([state, config]) => {
      const key = `${texture}-${state}`;
      if (!scene.anims.exists(key)) {
        scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(texture, config), ...config });
      }
    });
  });
  const archerStates = {
    idle: { start: 0, end: 4, frameRate: 8, repeat: -1 },
    run: { start: 22, end: 29, frameRate: 10, repeat: -1 },
    jump: { start: 22, end: 22, frameRate: 1, repeat: 0 },
    climb: { start: 22, end: 29, frameRate: 8, repeat: -1 },
    crouch: { start: 0, end: 0, frameRate: 1, repeat: 0 },
    attack: { start: 11, end: 21, frameRate: 28, repeat: 0 },
  };
  Object.entries(archerStates).forEach(([state, config]) => {
    const key = `hero_archer-${state}`;
    if (!scene.anims.exists(key)) scene.anims.create({ key, frames: scene.anims.generateFrameNumbers('hero_archer', config), ...config });
  });
}

export function createPlayer(scene, x, y, { avatar, scale, depth }) {
  const requestedId = avatar?.id === 'fairy' ? 'archer' : avatar?.id;
  const avatarId = ['wizard', 'elf', 'archer', 'dwarf'].includes(requestedId) ? requestedId : 'wizard';
  const isArcher = avatarId === 'archer';
  const layers = isArcher ? ['hero_archer'] : SHEET_LAYERS[avatarId];
  const visualScaleY = avatarId === 'dwarf' ? scale * 0.82 : scale;
  const player = scene.physics.add.sprite(x, y, layers[0])
    .setOrigin(0.5, 1)
    .setScale(scale, visualScaleY)
    .setCollideWorldBounds(true)
    .setBounce(0)
    .setDepth(depth);

  player.body.setSize(28, 64).setOffset(isArcher ? 18 : 26, 0);
  player.baseScale = { x: scale, y: visualScaleY };
  player.bodyOffsetX = isArcher ? 18 : 26;
  player.avatarId = avatarId;
  player.characterLayers = layers.slice(1).map((texture, index) => {
    const layer = scene.add.sprite(x, y, texture)
      .setOrigin(0.5, 1)
      .setScale(scale, visualScaleY)
      .setDepth(depth + index + 1);
    if (avatarId === 'wizard' && texture === 'hero_warrior_skirt') layer.setTint(0x8b5cf6);
    return layer;
  });
  player.characterLayers.forEach(layer => { layer.baseScale = { x: scale, y: visualScaleY }; });
  playPlayerState(player, 'idle');
  return player;
}

export function playPlayerState(player, state) {
  if (!player || player.characterState === state) return;
  player.characterState = state;
  const animation = texture => player.avatarId === 'archer' ? `hero_archer-${state}` : `${texture}-${state}`;
  player.play(animation(player.texture.key), true);
  player.characterLayers.forEach(layer => layer.play(animation(layer.texture.key), true));
}

export function facePlayer(player, direction) {
  player.flipX = player.avatarId === 'archer' ? direction < 0 : direction > 0;
}

export function attackStyleFor(avatarId) {
  return ({ wizard: 'magic', elf: 'sword', archer: 'arrow', dwarf: 'axe' })[avatarId] || 'sword';
}

export function attackReachFor(avatarId, base = 96) {
  return base + ({ wizard: 90, archer: 140, elf: 35, dwarf: 45 }[avatarId] || 0);
}

export function bossAttackConnects(avatarId, playerX, bossX, facing) {
  const visibleEdge = bossX - facing * 130;
  const distance = (visibleEdge - playerX) * facing;
  return distance >= -20 && distance <= attackReachFor(avatarId, 240);
}

export function setPlayerCrouching(player, crouching) {
  if (!player || player.crouching === crouching) return;
  player.crouching = crouching;
  player.body.setSize(28, crouching ? 34 : 64).setOffset(player.bodyOffsetX, crouching ? 30 : 0);
  player.crouchTween?.stop();
  player.setScale(player.baseScale.x, player.baseScale.y * (crouching ? 0.68 : 1));
  player.characterLayers.forEach(layer => layer.setScale(layer.baseScale.x, layer.baseScale.y * (crouching ? 0.68 : 1)));
}

export function playCharacterAttack(scene, player, direction, depth = 40) {
  player.attackUntil = scene.time.now + 380;
  playPlayerState(player, 'attack');
  const style = attackStyleFor(player.avatarId);
  const fx = scene.add.graphics().setPosition(player.x + direction * 28, player.y - 44).setDepth(depth);
  if (style === 'magic') {
    fx.fillStyle(0xa855f7, 0.35); fx.fillCircle(0, 0, 18);
    fx.fillStyle(0xe9d5ff, 1); fx.fillCircle(0, 0, 9);
    scene.tweens.add({ targets: fx, x: fx.x + direction * 240, alpha: 0, scale: 1.5, duration: 400, onComplete: () => fx.destroy() });
  } else if (style === 'arrow') {
    fx.lineStyle(5, 0xfef3c7, 1); fx.lineBetween(-direction * 18, 0, direction * 20, 0);
    fx.fillStyle(0x22c55e, 1); fx.fillTriangle(direction * 28, 0, direction * 16, -7, direction * 16, 7);
    scene.tweens.add({ targets: fx, x: fx.x + direction * 320, alpha: 0, duration: 400, onComplete: () => fx.destroy() });
  } else {
    const axe = style === 'axe';
    fx.lineStyle(axe ? 13 : 8, axe ? 0xf59e0b : 0x22d3ee, 0.95);
    fx.beginPath(); fx.arc(0, 0, axe ? 60 : 54, direction > 0 ? -1.2 : Math.PI - 1.2, direction > 0 ? 1.2 : Math.PI + 1.2, false); fx.strokePath();
    scene.tweens.add({ targets: fx, alpha: 0, scale: axe ? 1.3 : 1.15, duration: axe ? 330 : 260, onComplete: () => fx.destroy() });
  }
  scene.tweens.add({ targets: player, angle: { from: 0, to: direction * (style === 'axe' ? -24 : -15) }, duration: 100, yoyo: true, ease: 'Quad.out' });
}

export function syncPlayerVisuals(player) {
  if (!player) return;
  player.characterLayers.forEach(layer => {
    layer.setPosition(player.x, player.y);
    layer.setFlipX(player.flipX);
    layer.setAngle(player.angle);
    layer.setAlpha(player.alpha);
  });
}
