// Whispering Grove asset registry.
// Sprites needing transparency are generated on a solid magenta background and
// chroma-keyed in BootScene (real alpha, no checkerboard). Backgrounds/platforms
// are opaque. Portals + wisp are on black for additive blending.
export const WG_ASSETS = {
  backgrounds: {
    far: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/70dbdc217_generated_image.png',
    mid: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/65d1f2584_generated_image.png',
    near: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/5319c3729_generated_image.png',
    nearForeground: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/50b201c8e_generated_image.png',
    foreground: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/1b02e3238_generated_image.png',
  },
  platforms: {
    mid: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/bd3c7a115_generated_image.png',
    left: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/7106471f2_generated_image.png',
    right: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/7f0f3bb01_generated_image.png',
    island: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/1bfb5274d_generated_image.png',
    branch: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/3d47ebdab_generated_image.png',
  },
  climbables: {
    vine: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/a1d012685_generated_image.png',
    rope: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/55c8f6e68_generated_image.png',
  },
  portals: {
    blue: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/8942bfe0e_generated_image.png',
    amber: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/c8232b688_generated_image.png',
  },
  trees: {
    hollow: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/66f99b054_generated_image.png',
    leafy: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/34a99ec98_generated_image.png',
  },
  props: {
    mushroom: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/9a7ef9bb8_generated_image.png',
    fern: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/d883258d3_generated_image.png',
    bush: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/a19897a9d_generated_image.png',
    rock: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/c4015ac08_generated_image.png',
  },
  monsters: {
    wisp: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/f8302ac09_generated_image.png',
  },
};

export const WG_KEYS = {
  bgFar: 'wg_bg_far',
  bgMid: 'wg_bg_mid',
  bgNear: 'wg_bg_near',
  bgNearForeground: 'wg_bg_near_fg',
  bgForeground: 'wg_bg_foreground',
  platMid: 'wg_plat_mid',
  platLeft: 'wg_plat_left',
  platRight: 'wg_plat_right',
  platIsland: 'wg_plat_island',
  platBranch: 'wg_plat_branch',
  vine: 'wg_vine',
  rope: 'wg_rope',
  portalBlue: 'wg_portal_blue',
  portalAmber: 'wg_portal_amber',
  treeHollow: 'wg_tree_hollow',
  treeLeafy: 'wg_tree_leafy',
  propMushroom: 'wg_prop_mushroom',
  propFern: 'wg_prop_fern',
  propBush: 'wg_prop_bush',
  propRock: 'wg_prop_rock',
  monWisp: 'wg_mon_wisp',
};