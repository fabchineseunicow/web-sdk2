import _ from 'lodash';

import type { RawSymbol, SymbolState } from './types';
import { REEL_SCREEN } from './reelFrame';

export const SYMBOL_SIZE = 90;

export const REEL_PADDING = 0.53;

// initial board (padded top and bottom)
export const INITIAL_BOARD: RawSymbol[][] = [
	[
		{
			name: 'L3',
		},
		{
			name: 'H4',
		},
		{
			name: 'L2',
		},
		{
			name: 'H2',
		},
		{
			name: 'H4',
		},
		{
			name: 'L1',
		},
		{
			name: 'H3',
		},
	],
	[
		{
			name: 'L4',
		},
		{
			name: 'L4',
		},
		{
			name: 'L2',
		},
		{
			name: 'H4',
		},
		{
			name: 'H1',
		},
		{
			name: 'H4',
		},
		{
			name: 'H4',
		},
	],
	[
		{
			name: 'H1',
		},
		{
			name: 'L4',
		},
		{
			name: 'H3',
		},
		{
			name: 'L4',
		},
		{
			name: 'H1',
		},
		{
			name: 'L1',
		},
		{
			name: 'L1',
		},
	],
	[
		{
			name: 'L2',
		},
		{
			name: 'H3',
		},
		{
			name: 'H4',
		},
		{
			name: 'H2',
		},
		{
			name: 'L3',
		},
		{
			name: 'H2',
		},
		{
			name: 'H4',
		},
	],
	[
		{
			name: 'H2',
		},
		{
			name: 'L4',
		},
		{
			name: 'L3',
		},
		{
			name: 'L3',
		},
		{
			name: 'L2',
		},
		{
			name: 'H1',
		},
		{
			name: 'H1',
		},
	],
];

export const BOARD_DIMENSIONS = { x: INITIAL_BOARD.length, y: INITIAL_BOARD[0].length - 2 };

// Room between stacked symbols. Half of this sits above the top symbol and below the bottom one.
export const SYMBOL_ROW_GAP = 16;
export const SYMBOL_PITCH_Y = SYMBOL_SIZE + SYMBOL_ROW_GAP;

// Spread the columns across the screen. Symbols stay SYMBOL_SIZE; only the gap grows.
const screenSpan = REEL_SCREEN.width * ((SYMBOL_PITCH_Y * BOARD_DIMENSIONS.y) / REEL_SCREEN.height);
export const REEL_GAP =
	(screenSpan - SYMBOL_SIZE * BOARD_DIMENSIONS.x) / (BOARD_DIMENSIONS.x - 1);

export const BOARD_SIZES = {
	width: SYMBOL_SIZE * BOARD_DIMENSIONS.x + REEL_GAP * (BOARD_DIMENSIONS.x - 1),
	height: SYMBOL_PITCH_Y * BOARD_DIMENSIONS.y,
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

const SPIN_OPTIONS_SHARED = {
	reelBounceBackSpeed: 0.15,
	reelSpinSpeedBeforeBounce: 4,
	reelPaddingMultiplierNormal: 1.2,
	reelPaddingMultiplierAnticipated: 10,
	reelSpinDelay: 145,
};

export const SPIN_OPTIONS_DEFAULT = {
	...SPIN_OPTIONS_SHARED,
	reelPreSpinSpeed: 2,
	reelSpinSpeed: 3,
	reelBounceSizeMulti: 0.3,
};

export const SPIN_OPTIONS_FAST = {
	...SPIN_OPTIONS_SHARED,
	reelPreSpinSpeed: 5,
	reelSpinSpeed: 5,
	reelBounceSizeMulti: 0.05,
};

export const MOTION_BLUR_VELOCITY = 31;

export const zIndexes = {
	background: {
		backdrop: -3,
		normal: -2,
		feature: -1,
	},
};

const explosion = {
	type: 'spine',
	assetKey: 'explosion',
	animationName: 'explosion',
	sizeRatios: { width: 1, height: 1 },
};

// Frame 0's skull (230×260 of the 290 cell) is drawn as wide as H2's controller.
// The sheet stays at its native 290px; the source is already the on-screen size.
const h1SizeRatios = { width: 290 / 230, height: 290 / 230 };
const h1AnimationSpeed = 1000 / (74 * 60);
const h1Hold = {
	type: 'spriteSheet',
	assetKey: 'h1',
	sizeRatios: h1SizeRatios,
	animationSpeed: h1AnimationSpeed,
	play: false,
	loop: false,
} as const;
const h1Win = { ...h1Hold, play: true, loop: false };

// H1's skull is 260px tall. H2's controller is 411×332 inside a 584×466 cell.
// The controller's long side matches the skull's long side. Native pixels, same shape.
const h2PixelsPerWorld = 300 / SYMBOL_SIZE;
const h1Long = SYMBOL_SIZE * (260 / 230);
const h2SizeRatios = {
	width: (h1Long * (584 / 411)) / SYMBOL_SIZE,
	height: (h1Long * (466 / 411)) / SYMBOL_SIZE,
};
const h2AnimationSpeed = 1000 / (74 * 60);
const h2Hold = {
	type: 'spriteSheet',
	assetKey: 'h2',
	sizeRatios: h2SizeRatios,
	animationSpeed: h2AnimationSpeed,
	play: false,
	loop: false,
} as const;
const h2Win = { ...h2Hold, play: true, loop: false };

// Frame 0's coin (323×349 of the 896×504 cell) is drawn as wide as H2's controller.
// Frames are resampled once from the source at the same pixel density, then drawn 1:1.
const H4_BAKE_W = 832;
const H4_BAKE_H = 468;
const h4SizeRatios = {
	width: H4_BAKE_W / (SYMBOL_SIZE * h2PixelsPerWorld),
	height: H4_BAKE_H / (SYMBOL_SIZE * h2PixelsPerWorld),
};
const h4AnimationSpeed = 1000 / (69 * 60);
const h4Hold = {
	type: 'spriteSheet',
	assetKey: 'h4',
	sizeRatios: h4SizeRatios,
	animationSpeed: h4AnimationSpeed,
	play: false,
	loop: false,
} as const;
const h4Win = { ...h4Hold, play: true, loop: false };
// Frame 0's visor fills 689×407 of the 694×412 cell. Its long side matches H1's skull.
// Native pixels, same shape.
const h3CellW = 694;
const h3CellH = 412;
const h3ContentLong = 689;
const h3SizeRatios = {
	width: (h1Long * (h3CellW / h3ContentLong)) / SYMBOL_SIZE,
	height: (h1Long * (h3CellH / h3ContentLong)) / SYMBOL_SIZE,
};
const h3AnimationSpeed = 1000 / (59 * 60);
const h3Hold = {
	type: 'spriteSheet',
	assetKey: 'h3',
	sizeRatios: h3SizeRatios,
	animationSpeed: h3AnimationSpeed,
	play: false,
	loop: false,
} as const;
const h3Win = { ...h3Hold, play: true, loop: false };
const h5Static = { type: 'sprite', assetKey: 'h5.webp', sizeRatios: { width: 1, height: 1 } };

const l1Static = { type: 'sprite', assetKey: 'l1', sizeRatios: { width: 1, height: 1 } };
const l2Static = { type: 'sprite', assetKey: 'l2', sizeRatios: { width: 1, height: 1 } };
const l3Static = { type: 'sprite', assetKey: 'l3', sizeRatios: { width: 1, height: 1 } };
const l4Static = { type: 'sprite', assetKey: 'l4', sizeRatios: { width: 1, height: 1 } };
const l5Static = { type: 'sprite', assetKey: 'l5', sizeRatios: { width: 1, height: 1 } };

// Full cell is 736x504. The badge sits in the middle, so the drawn frame is wider than one reel cell and the burst can extend past it. Texture is 574x393: the previous 499x342 frame, 15% larger, lanczos-baked once from the original cell at the same pixels per world unit.
const scatterSizeRatios = { width: 574 / 300, height: 393 / 300 };
const scatterAnimationSpeed = 36 / (2.592 * 60);
const scatterHold = {
	type: 'spriteSheet',
	assetKey: 'scatter',
	sizeRatios: scatterSizeRatios,
	animationSpeed: scatterAnimationSpeed,
	play: false,
	loop: false,
} as const;
const scatterLoop = { ...scatterHold, play: true, loop: true };

// Compact wild sheet is 508x504. Drawn at one reel cell, baked at the max reel scale and 2x device pixels.
const wildSizeRatios = { width: 1, height: 504 / 508 };
const wildAnimationSpeed = 36 / (2.016 * 60);
const wildHold = {
	type: 'spriteSheet',
	assetKey: 'wild',
	sizeRatios: wildSizeRatios,
	animationSpeed: wildAnimationSpeed,
	play: false,
	loop: false,
} as const;
const wildLoop = { ...wildHold, play: true, loop: true };

const xStatic = {
	type: 'sprite',
	assetKey: 'l2.png',
	sizeRatios: { width: 1, height: 1 },
};

const pStatic = {
	type: 'sprite',
	assetKey: 'scatter.png',
	sizeRatios: { width: 1, height: 1 },
};

export const SYMBOL_INFO_MAP = {
	H1: {
		explosion,
		win: h1Win,
		postWinStatic: h1Hold,
		static: h1Hold,
		spin: h1Hold,
		land: h1Hold,
	},
	H2: {
		explosion,
		win: h2Win,
		postWinStatic: h2Hold,
		static: h2Hold,
		spin: h2Hold,
		land: h2Hold,
	},
	H3: {
		explosion,
		win: h3Win,
		postWinStatic: h3Hold,
		static: h3Hold,
		spin: h3Hold,
		land: h3Hold,
	},
	H4: {
		explosion,
		win: h4Win,
		postWinStatic: h4Hold,
		static: h4Hold,
		spin: h4Hold,
		land: h4Hold,
	},
	H5: {
		explosion,
		win: {
			type: 'spine',
			assetKey: 'H5',
			animationName: 'h5',
			sizeRatios: { width: 0.5 * 0.9, height: HIGH_SYMBOL_SIZE * 0.53 },
		},
		postWinStatic: h5Static,
		static: h5Static,
		spin: h5Static,
		land: h5Static,
	},
	L1: {
		explosion,
		win: l1Static,
		postWinStatic: l1Static,
		static: l1Static,
		spin: l1Static,
		land: l1Static,
	},
	L2: {
		explosion,
		win: l2Static,
		postWinStatic: l2Static,
		static: l2Static,
		spin: l2Static,
		land: l2Static,
	},
	L3: {
		explosion,
		win: l3Static,
		postWinStatic: l3Static,
		static: l3Static,
		spin: l3Static,
		land: l3Static,
	},
	L4: {
		explosion,
		win: l4Static,
		postWinStatic: l4Static,
		static: l4Static,
		spin: l4Static,
		land: l4Static,
	},
	L5: {
		explosion,
		win: l5Static,
		postWinStatic: l5Static,
		static: l5Static,
		spin: l5Static,
		land: l5Static,
	},
	S: {
		explosion,
		postWinStatic: scatterLoop,
		static: scatterLoop,
		spin: scatterHold,
		win: scatterLoop,
		land: scatterLoop,
	},
	W: {
		explosion,
		static: wildLoop,
		spin: wildHold,
		land: wildLoop,
		win: wildLoop,
		postWinStatic: wildLoop,
	},
	X: {
		explosion: xStatic,
		win: xStatic,
		postWinStatic: xStatic,
		static: xStatic,
		spin: xStatic,
		land: xStatic,
	},
	P: {
		explosion: pStatic,
		static: pStatic,
		spin: pStatic,
		land: pStatic,
		win: pStatic,
		postWinStatic: pStatic,
	},
} as const;

export const SCATTER_LAND_SOUND_MAP = {
	1: 'sfx_scatter_drop',
	2: 'sfx_scatter_drop',
	3: 'sfx_scatter_drop',
	4: 'sfx_scatter_drop',
	5: 'sfx_scatter_drop',
} as const;
