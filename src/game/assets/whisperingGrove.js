// Whispering Grove asset registry.
// Organized by the conceptual folder structure from the art-direction reference.
// URLs are AI-generated initial art following the reference style; swap any URL
// with a production PNG to upgrade that single asset (no code changes needed).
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
    vine: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/7214448d4_generated_image.png',
    rope: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/b9bc354d3_generated_image.png',
  },
  portals: {
    blue: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/8942bfe0e_generated_image.png',
    amber: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/c8232b688_generated_image.png',
  },
  trees: {
    hollow: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/68a67cb57_generated_image.png',
    leafy: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/066f0a8f6_generated_image.png',
    stump: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/c26ccef98_generated_image.png',
  },
  props: {
    mushroom: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/087f464c3_generated_image.png',
    flower: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/14120b941_generated_image.png',
    crystal: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/45b0a0888_generated_image.png',
    log: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/ea7e73666_generated_image.png',
    bush: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/59618d3c8_generated_image.png',
    fern: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/37114c717_generated_image.png',
    rock: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/2de3ef872_generated_image.png',
    lantern: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/f780e53c8_generated_image.png',
    sign: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/133d88ced_generated_image.png',
  },
  monsters: {
    slime: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/56cd4e63f_generated_image.png',
    mushroom: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/498991d88_generated_image.png',
    boar: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/f7fa11154_generated_image.png',
    wisp: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/f8302ac09_generated_image.png',
    golem: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/641526a6b_generated_image.png',
  },
  fx: {
    butterfly: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/efa37a154_generated_image.png',
    leaf: 'https://media.base44.com/images/public/6a818869233e2822d871f70a/de5520476_generated_image.png',
  },
};

// Phaser texture keys used by the MapGenerator.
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
  treeStump: 'wg_tree_stump',
  propMushroom: 'wg_prop_mushroom',
  propFlower: 'wg_prop_flower',
  propCrystal: 'wg_prop_crystal',
  propLog: 'wg_prop_log',
  propBush: 'wg_prop_bush',
  propFern: 'wg_prop_fern',
  propRock: 'wg_prop_rock',
  propLantern: 'wg_prop_lantern',
  propSign: 'wg_prop_sign',
  monSlime: 'wg_mon_slime',
  monMushroom: 'wg_mon_mushroom',
  monBoar: 'wg_mon_boar',
  monWisp: 'wg_mon_wisp',
  monGolem: 'wg_mon_golem',
  fxButterfly: 'wg_fx_butterfly',
  fxLeaf: 'wg_fx_leaf',
};