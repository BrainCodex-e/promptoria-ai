const SHEET_LAYERS = {
  wizard: ['hero_body', 'hero_mage_dress', 'hero_mage_hair', 'hero_mage_hat'],
  elf: ['hero_body', 'hero_elf_dress', 'hero_elf_ears', 'hero_elf_hair'],
};

const STATES = {
  idle:  { start: 0,  end: 4,  frameRate: 8,  repeat: -1 },
  run:   { start: 20, end: 27, frameRate: 10, repeat: -1 },
  jump:  { start: 30, end: 33, frameRate: 10, repeat: 0 },
  climb: { start: 10, end: 17, frameRate: 6,  repeat: -1 },
};

export const CHARACTER_ASSETS = {
  hero_body: '/assets/characters/body.png',
  hero_mage_dress: '/assets/characters/mage-dress.png',
  hero_mage_hair: '/assets/characters/mage-hair.png',
  hero_mage_hat: '/assets/characters/mage-hat.png',
  hero_elf_dress: '/assets/characters/elf-dress.png',
  hero_elf_ears: '/assets/characters/elf-ears.png',
  hero_elf_hair: '/assets/characters/elf-hair.png',
  hero_fairy: '/assets/characters/fairy.png',
};

export function defineCharacterAnimations(scene) {
  Object.keys(CHARACTER_ASSETS).filter(key => key !== 'hero_fairy').forEach(texture => {
    Object.entries(STATES).forEach(([state, config]) => {
      const key = `${texture}-${state}`;
      if (!scene.anims.exists(key)) {
        scene.anims.create({ key, frames: scene.anims.generateFrameNumbers(texture, config), ...config });
      }
    });
  });
  if (!scene.anims.exists('hero_fairy-fly')) {
    scene.anims.create({
      key: 'hero_fairy-fly',
      frames: scene.anims.generateFrameNumbers('hero_fairy', { start: 0, end: 7 }),
      frameRate: 10,
      repeat: -1,
    });
  }
}

export function createPlayer(scene, x, y, { avatar, scale, depth }) {
  const avatarId = avatar?.id === 'elf' || avatar?.id === 'fairy' ? avatar.id : 'wizard';
  const isFairy = avatarId === 'fairy';
  const layers = isFairy ? ['hero_fairy'] : SHEET_LAYERS[avatarId];
  const visualScale = isFairy ? scale * 2 : scale;
  const player = scene.physics.add.sprite(x, y, layers[0])
    .setOrigin(0.5, 1)
    .setScale(visualScale)
    .setCollideWorldBounds(true)
    .setBounce(0)
    .setDepth(depth);

  player.body.setSize(isFairy ? 14 : 28, isFairy ? 32 : 64)
    .setOffset(isFairy ? 9 : 26, 0);
  player.avatarId = avatarId;
  player.characterLayers = layers.slice(1).map((texture, index) => (
    scene.add.sprite(x, y, texture)
      .setOrigin(0.5, 1)
      .setScale(visualScale)
      .setDepth(depth + index + 1)
  ));
  playPlayerState(player, 'idle');
  return player;
}

export function playPlayerState(player, state) {
  if (!player || player.characterState === state) return;
  player.characterState = state;
  const animation = texture => player.avatarId === 'fairy' ? 'hero_fairy-fly' : `${texture}-${state}`;
  player.play(animation(player.texture.key), true);
  player.characterLayers.forEach(layer => layer.play(animation(layer.texture.key), true));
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
