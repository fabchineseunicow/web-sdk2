import _ from 'lodash';
import type { Tween } from 'svelte/motion';

import { stateBet } from 'state-shared';
import { createEnhanceBoard, createReelForSpinning } from 'utils-slots';
import { createGetWinLevelDataByWinLevelAlias } from 'utils-shared/winLevel';

import type { GameType, Prize, RawSymbol, Wild } from './types';
import { desktopHudLayout } from 'utils-layout';

import { stateLayoutDerived } from './stateLayout';
import { winLevelMap } from './winLevelMap';
import { eventEmitter } from './eventEmitter';
import {
	SYMBOL_PITCH_Y,
	BOARD_SIZES,
	INITIAL_BOARD,
	BOARD_DIMENSIONS,
	SPIN_OPTIONS_DEFAULT,
	SPIN_OPTIONS_FAST,
	INITIAL_SYMBOL_STATE,
	SCATTER_LAND_SOUND_MAP,
	SYMBOL_INFO_MAP,
} from './constants';

const onSymbolLand = ({ rawSymbol }: { rawSymbol: RawSymbol }) => {
	if (rawSymbol.name === 'S') {
		eventEmitter.broadcast({ type: 'soundScatterCounterIncrease' });
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: SCATTER_LAND_SOUND_MAP[scatterLandIndex()],
			forcePlay: true,
		});
	}

	if (rawSymbol.name === 'P' || rawSymbol.name === 'W') {
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: 'sfx_multiplier_landing',
		});
	}
};

const board = _.range(BOARD_DIMENSIONS.x).map((reelIndex) => {
	const reel = createReelForSpinning({
		reelIndex,
		symbolHeight: SYMBOL_PITCH_Y,
		initialSymbols: INITIAL_BOARD[reelIndex],
		initialSymbolState: INITIAL_SYMBOL_STATE,
		onReelStopping: () => {
			eventEmitter.broadcast({
				type: 'soundOnce',
				name: 'sfx_reel_stop_1',
				forcePlay: !stateBet.isTurbo,
			});
		},
		onSymbolLand,
	});

	reel.reelState.spinOptions = () =>
		reel.reelState.spinType === 'fast' ? SPIN_OPTIONS_FAST : SPIN_OPTIONS_DEFAULT;

	return reel;
});

export type Reel = (typeof board)[number];
export type ReelSymbol = Reel['reelState']['symbols'][number];

export type ExpandingWild = {
	wild: Wild;
	state: 'expand' | 'expandedIdle' | 'expandedWin';
	multiplierScale: Tween<number>;
	oncomplete: () => void;
};

export type StickySymbolState = 'hit' | 'open' | 'idle' | 'win';

export type StickySymbol = {
	prize: Prize;
	isOpen: boolean;
	state: StickySymbolState;
	oncomplete: () => void;
};

export const stateGame = $state({
	board,
	gameType: 'basegame' as GameType,
	scatterCounter: 0,
	expandingWilds: [] as ExpandingWild[],
	stickySymbols: [] as StickySymbol[],
	// Idle clip shared by every visible copy of one symbol. The token restarts them together.
	symbolIdle: null as null | { name: string; token: number },
	// Increment to replay the laser toast on the right. 0 is the standing pose.
	cheeseMascotToken: 0,
	// Bonus-trigger flight is playing, so the side hover is hidden.
	bonusFlyPlaying: false,
	// Positions of the symbol group currently paying. The halo plays behind each one.
	winHalos: [] as { reel: number; row: number }[],
	winHaloToken: 0,
	// URL preview of numeric badges. Cleared when the next spin starts.
	multiplierPreview: false,
});

const IDLE_SYMBOLS = ['H1', 'H2', 'H3', 'H4'] as const;

const idleClipMs = (name: (typeof IDLE_SYMBOLS)[number]) => {
	const info = SYMBOL_INFO_MAP[name].win;
	if (info.type !== 'spriteSheet') return 2000;
	return Math.ceil(36 * (1000 / (info.animationSpeed * 60)));
};

const reelsBusy = () =>
	board.some(
		(reel) =>
			reel.reelState.motion !== 'stopped' ||
			reel.reelState.symbols.some(
				(symbol) =>
					symbol.symbolState === 'win' ||
					symbol.symbolState === 'spin' ||
					symbol.symbolState === 'land',
			),
	);

const visibleIdleNames = () => {
	const names = new Set<string>();
	for (const reel of board) {
		if (stateGame.expandingWilds.some((wild) => wild.wild.reel === reel.reelIndex)) continue;
		const symbols = reel.reelState.symbols;
		for (let index = 1; index < symbols.length - 1; index++) {
			const name = symbols[index].rawSymbol.name;
			if ((IDLE_SYMBOLS as readonly string[]).includes(name)) names.add(name);
		}
	}
	return [...names];
};

export const startSymbolIdle = () => {
	let timer = 0;
	let alive = true;
	let lastName = '';
	const wait = (ms: number, then: () => void) => {
		timer = window.setTimeout(then, ms);
	};
	const gap = () => 1400 + Math.random() * 2600;
	const playNext = () => {
		if (!alive) return;
		if (reelsBusy()) {
			stateGame.symbolIdle = null;
			wait(400, playNext);
			return;
		}
		const names = visibleIdleNames();
		if (!names.length) {
			wait(800, playNext);
			return;
		}
		const choices = names.length > 1 ? names.filter((name) => name !== lastName) : names;
		const name = choices[Math.floor(Math.random() * choices.length)] as (typeof IDLE_SYMBOLS)[number];
		lastName = name;
		const token = performance.now();
		stateGame.symbolIdle = { name, token };
		wait(idleClipMs(name), () => {
			if (stateGame.symbolIdle?.token === token) stateGame.symbolIdle = null;
			wait(gap(), playNext);
		});
	};
	wait(gap(), playNext);
	return () => {
		alive = false;
		window.clearTimeout(timer);
	};
};

const boardLayout = () => {
	const main = stateLayoutDerived.mainLayout();
	let y = main.height * 0.5;

	let x = main.width * 0.5;

	if (stateLayoutDerived.layoutType() === 'desktop') {
		const canvas = stateLayoutDerived.canvasSizes();
		const hud = desktopHudLayout(canvas.width, canvas.height);
		const scale = main.scale || 1;
		x = main.width * 0.5 + (hud.reel.centerX - canvas.width * 0.5) / scale;
		y = main.height * 0.5 + (hud.reel.centerY - canvas.height * 0.5) / scale;
	}

	return {
		x,
		y,
		anchor: { x: 0.5, y: 0.5 },
		pivot: { x: BOARD_SIZES.width / 2, y: BOARD_SIZES.height / 2 },
		...BOARD_SIZES,
	};
};

const boardRaw = () =>
	board.map((reel) => reel.reelState.symbols.map((reelSymbol) => reelSymbol.rawSymbol));

const scatterLandIndex = () => {
	if (stateGame.scatterCounter > 5) return 5;
	if (stateGame.scatterCounter < 1) return 1;
	return stateGame.scatterCounter as 1 | 2 | 3 | 4 | 5;
};

const { enhanceBoard } = createEnhanceBoard();
const enhancedBoard = enhanceBoard({ board: stateGame.board });

let lastBaitSkipAt = 0;
let expandingWildSkip: () => boolean = () => false;

/** ExpandingWilds registers this while its sequence is playing. */
export const registerExpandingWildSkip = (handler: () => boolean) => {
	expandingWildSkip = handler;
	return () => {
		if (expandingWildSkip === handler) expandingWildSkip = () => false;
	};
};

const skipExpandingWild = () => expandingWildSkip();

/** Land the reel that is baiting and start the next reel's bait. */
const skipBaitToNextReel = () => {
	const now = performance.now();
	if (now - lastBaitSkipAt < 80) return true;

	const currentIndex = stateGame.board.findIndex(
		(reel) => reel.reelState.anticipating && reel.reelState.motion !== 'stopped',
	);
	if (currentIndex < 0) return false;
	lastBaitSkipAt = now;

	const current = stateGame.board[currentIndex];
	current.reelState.anticipating = false;
	current.stop();

	const next = stateGame.board[currentIndex + 1];
	if (next && next.reelState.spinType === 'anticipated' && next.reelState.motion !== 'stopped') {
		next.reelState.anticipating = true;
	}
	return true;
};

export const { getWinLevelDataByWinLevelAlias } = createGetWinLevelDataByWinLevelAlias({
	winLevelMap,
});

export const stateGameDerived = {
	onSymbolLand,
	boardLayout,
	boardRaw,
	scatterLandIndex,
	enhancedBoard,
	skipBaitToNextReel,
	skipExpandingWild,
	getWinLevelDataByWinLevelAlias,
};
