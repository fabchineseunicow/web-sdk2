import type { RawSymbol, SymbolState } from './types';

export const SYMBOL_SIZE = 80;
export const REEL_PADDING = 0.53;

// 6 Reels, 7 symbols per reel (1 top pad + 5 playable + 1 bottom pad)
export const INITIAL_BOARD: RawSymbol[][] = Array(6).fill(null).map(() => [
  { name: 'L1' }, 
  { name: 'H1' }, { name: 'L2' }, { name: 'L3' }, { name: 'H2' }, { name: 'L1' }, 
  { name: 'L4' }
]);

export const BOARD_DIMENSIONS = { x: INITIAL_BOARD.length, y: INITIAL_BOARD[0].length - 2 };

export const BOARD_SIZES = {
  width: SYMBOL_SIZE * BOARD_DIMENSIONS.x,
  height: SYMBOL_SIZE * BOARD_DIMENSIONS.y,
};

export const BACKGROUND_RATIO = 2039 / 1000;
export const PORTRAIT_BACKGROUND_RATIO = 1242 / 2208;
const PORTRAIT_RATIO = 800 / 1422;
const LANDSCAPE_RATIO = 1600 / 900;
const DESKTOP_RATIO = 1422 / 800;

const DESKTOP_HEIGHT = 800;
const LANDSCAPE_HEIGHT = 900;
const PORTRAIT_HEIGHT = 1422;
export const DESKTOP_MAIN_SIZES = { width: DESKTOP_HEIGHT * DESKTOP_RATIO, height: DESKTOP_HEIGHT };
export const LANDSCAPE_MAIN_SIZES = {
  width: LANDSCAPE_HEIGHT * LANDSCAPE_RATIO,
  height: LANDSCAPE_HEIGHT,
};
export const PORTRAIT_MAIN_SIZES = {
  width: PORTRAIT_HEIGHT * PORTRAIT_RATIO,
  height: PORTRAIT_HEIGHT,
};

export const HIGH_SYMBOLS = ['H1', 'H2', 'H3', 'H4', 'H5'];
export const INITIAL_SYMBOL_STATE: SymbolState = 'static';

const HIGH_SYMBOL_SIZE = 0.9;
const LOW_SYMBOL_SIZE = 0.9;
const SPECIAL_SYMBOL_SIZE = 1;

const SPIN_OPTIONS_SHARED = {
  reelFallInDelay: 80,
  reelPaddingMultiplierNormal: 1.25,
  reelPaddingMultiplierAnticipated: 18,
  reelFallOutDelay: 145,
};

export const SPIN_OPTIONS_DEFAULT = {
  ...SPIN_OPTIONS_SHARED,
  symbolFallInSpeed: 3.5,
  symbolFallInInterval: 30,
  symbolFallInBounceSpeed: 0.15,
  symbolFallInBounceSizeMulti: 0.5,
  symbolFallOutSpeed: 3.5,
  symbolFallOutInterval: 20,
};

export const SPIN_OPTIONS_FAST = {
  ...SPIN_OPTIONS_SHARED,
  symbolFallInSpeed: 7,
  symbolFallInInterval: 0,
  symbolFallInBounceSpeed: 0.3,
  symbolFallInBounceSizeMulti: 0.25,
  symbolFallOutSpeed: 7,
  symbolFallOutInterval: 0,
};

export const MOTION_BLUR_VELOCITY = 31;

export const zIndexes = {
  background: { backdrop: -3, normal: -2, feature: -1 },
};

export const SCATTER_LAND_SOUND_MAP = {
  1: 'sfx_scatter_stop_1', 2: 'sfx_scatter_stop_2', 3: 'sfx_scatter_stop_3',
  4: 'sfx_scatter_stop_4', 5: 'sfx_scatter_stop_5',
} as const;

// Asset Definitions
const explosion = { type: 'spine', assetKey: 'explosion', animationName: 'explosion', sizeRatios: { width: 1, height: 1 } };
const h1Static = { type: 'sprite', assetKey: 'h1.webp', sizeRatios: { width: 1, height: 1 } };
const h2Static = { type: 'sprite', assetKey: 'h2.webp', sizeRatios: { width: 1, height: 1 } };
const h3Static = { type: 'sprite', assetKey: 'h3.webp', sizeRatios: { width: 1, height: 1 } };
const h4Static = { type: 'sprite', assetKey: 'h4.webp', sizeRatios: { width: 1, height: 1 } };
const l1Static = { type: 'sprite', assetKey: 'l1.webp', sizeRatios: { width: 1, height: 1 } };
const l2Static = { type: 'sprite', assetKey: 'l2.webp', sizeRatios: { width: 1, height: 1 } };
const l3Static = { type: 'sprite', assetKey: 'l3.webp', sizeRatios: { width: 1, height: 1 } };
const l4Static = { type: 'sprite', assetKey: 'l4.webp', sizeRatios: { width: 1, height: 1 } };
const sStatic = { type: 'sprite', assetKey: 's.png', sizeRatios: { width: 1.243, height: 1.243 } };
const wStatic = { type: 'sprite', assetKey: 'w.png', sizeRatios: { width: 1.12, height: 1.12 } };

export const SYMBOL_INFO_MAP = {
  H1: { explosion, win: { type: 'spine', assetKey: 'H1', animationName: 'h1', sizeRatios: { width: 0.57, height: 0.57 } }, static: h1Static, spin: h1Static, land: h1Static, postWinStatic: h1Static },
  H2: { explosion, win: { type: 'spine', assetKey: 'H2', animationName: 'h2', sizeRatios: { width: 0.5, height: 0.57 } }, static: h2Static, spin: h2Static, land: h2Static, postWinStatic: h2Static },
  H3: { explosion, win: { type: 'spine', assetKey: 'H3', animationName: 'h3', sizeRatios: { width: 0.45, height: 0.53 } }, static: h3Static, spin: h3Static, land: h3Static, postWinStatic: h3Static },
  H4: { explosion, win: { type: 'spine', assetKey: 'H4', animationName: 'h4', sizeRatios: { width: 0.45, height: 0.53 } }, static: h4Static, spin: h4Static, land: h4Static, postWinStatic: h4Static },
  L1: { explosion, win: { type: 'spine', assetKey: 'L1', animationName: 'l1', sizeRatios: { width: 0.37, height: 0.65 } }, static: l1Static, spin: l1Static, land: l1Static, postWinStatic: l1Static },
  L2: { explosion, win: { type: 'spine', assetKey: 'L2', animationName: 'l2', sizeRatios: { width: 0.37, height: 0.65 } }, static: l2Static, spin: l2Static, land: l2Static, postWinStatic: l2Static },
  L3: { explosion, win: { type: 'spine', assetKey: 'L3', animationName: 'l3', sizeRatios: { width: 0.37, height: 0.63 } }, static: l3Static, spin: l3Static, land: l3Static, postWinStatic: l3Static },
  L4: { explosion, win: { type: 'spine', assetKey: 'L4', animationName: 'l4', sizeRatios: { width: 0.37, height: 0.63 } }, static: l4Static, spin: l4Static, land: l4Static, postWinStatic: l4Static },
  W: { explosion, static: wStatic, spin: wStatic, land: wStatic, postWinStatic: wStatic, win: { type: 'spine', assetKey: 'W', animationName: 'wild_dynamite', sizeRatios: { width: 1.35, height: 1.15 } } },
  S: { explosion, static: sStatic, spin: sStatic, land: sStatic, postWinStatic: sStatic, win: { type: 'spine', assetKey: 'S', animationName: 'scatter_win', sizeRatios: { width: 2.5, height: 2.3 } } },
} as const;