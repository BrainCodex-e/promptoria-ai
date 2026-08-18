const SHEET_LAYERS = {
  wizard: ['hero_mage_body', 'hero_mage_pants', 'hero_mage_shirt', 'hero_mage_hair', 'hero_mage_hat'],
  elf: ['hero_warrior_shield', 'hero_warrior_body', 'hero_warrior_boots', 'hero_warrior_skirt', 'hero_warrior_sleeves', 'hero_warrior_armor', 'hero_warrior_sword', 'hero_warrior_hair'],
  dwarf: ['hero_dwarf_body', 'hero_dwarf_boots', 'hero_dwarf_pants', 'hero_dwarf_shirt', 'hero_dwarf_axe', 'hero_dwarf_hair'],
};

const STATES = {
  idle:  { start: 0,  end: 4,  frameRate: 8,  repeat: -1 },
  run:   { start: 20, end: 27, frameRate: 10, repeat: -1 },
  jump:  { start: 30, end: 33, frameRate: 10, repeat: 0 },
  climb: { start: 10, end: 17, frameRate: 6,  repeat: -1 },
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
  player.avatarId = avatarId;
  player.characterLayers = layers.slice(1).map((texture, index) => (
    scene.add.sprite(x, y, texture)
      .setOrigin(0.5, 1)
      .setScale(scale, visualScaleY)
      .setDepth(depth + index + 1)
  ));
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

export function syncPlayerVisuals(player) {
  if (!player) return;
  player.characterLayers.forEach(layer => {
    layer.setPosition(player.x, player.y);
    layer.setFlipX(player.flipX);
    layer.setAngle(player.angle);
    layer.setAlpha(player.alpha);
  });
}
