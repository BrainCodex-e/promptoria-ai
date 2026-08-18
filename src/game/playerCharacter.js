const SHEET_LAYERS = {
  wizard: ['hero_mage_body', 'hero_mage_pants', 'hero_mage_shirt', 'hero_mage_hair', 'hero_mage_hat'],
  elf: ['hero_warrior_shield', 'hero_warrior_body', 'hero_warrior_boots', 'hero_warrior_skirt', 'hero_warrior_sleeves', 'hero_warrior_armor', 'hero_warrior_sword', 'hero_warrior_hair'],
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

export function facePlayer(player, direction) {
  player.flipX = direction < 0;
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
