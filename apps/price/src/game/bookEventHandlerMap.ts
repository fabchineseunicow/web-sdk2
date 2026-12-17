import _ from 'lodash';

import { recordBookEvent, checkIsMultipleRevealEvents, type BookEventHandlerMap } from 'utils-book';
import { bookEventAmountToBetAmountMultiplier } from 'utils-shared/amount';
import { stateBet } from 'state-shared';
import { eventEmitter } from './eventEmitter';
import { hideBonusSkip, showBonusSkip, stateBonusSkip } from './bonusSkip.svelte';
import { playBookEvent } from './utils';
import { winLevelMap, type WinLevel, type WinLevelData } from './winLevelMap';
import { stateGame, stateGameDerived } from './stateGame.svelte';
import type { BookEvent, BookEventOfType, BookEventContext } from './typesBookEvent';
import type { Position } from './types';
import config from './config';

const showsWinScreen = (amount: number) => bookEventAmountToBetAmountMultiplier(amount) > 50;

const bonusRoundKeepsSoundtrack = (bookEvents: BookEvent[]) =>
	stateGame.gameType === 'freegame' ||
	bookEvents.some((event) => event.type === 'freeSpinTrigger' || event.type === 'freeSpinEnd');

const winLevelSoundsPlay = ({
	winLevelData,
	keepSoundtrack = false,
}: {
	winLevelData: WinLevelData;
	keepSoundtrack?: boolean;
}) => {
	if (winLevelData?.alias === 'max') eventEmitter.broadcastAsync({ type: 'uiHide' });
	if (winLevelData?.sound?.sfx) {
		eventEmitter.broadcast({ type: 'soundOnce', name: winLevelData.sound.sfx });
	}
	if (winLevelData?.sound?.bgm && !keepSoundtrack) {
		eventEmitter.broadcast({ type: 'soundMusic', name: winLevelData.sound.bgm });
	}
};

const winLevelSoundsStop = (keepSoundtrack = false) => {
	if (!keepSoundtrack) {
		eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
	}
	eventEmitter.broadcastAsync({ type: 'uiShow' });
};

const showMaxWin = async (amount: number) => {
	if (skipped()) return;
	const winLevelData = winLevelMap[10];

	const keepSoundtrack = stateGame.gameType === 'freegame';
	eventEmitter.broadcast({ type: 'winShow' });
	winLevelSoundsPlay({ winLevelData, keepSoundtrack });
	await eventEmitter.broadcastAsync({
		type: 'winUpdate',
		amount,
		winLevelData,
	});
	winLevelSoundsStop(keepSoundtrack);
	eventEmitter.broadcast({ type: 'winHide' });
};

const LOW_TO_HIGH_SYMBOLS = ['L5', 'L4', 'L3', 'L2', 'L1', 'H4', 'H3', 'H2', 'H1', 'W'];

const symbolPayRank = (symbol: string) => {
	const index = LOW_TO_HIGH_SYMBOLS.indexOf(symbol);
	return index === -1 ? LOW_TO_HIGH_SYMBOLS.length : index;
};

const positionsOfSymbol = (symbol: string, wins: { symbol: string; positions: Position[] }[]) => {
	const seen = new Set<string>();
	const positions: Position[] = [];
	for (const win of wins) {
		for (const position of win.positions) {
			const landed = stateGame.board[position.reel]?.reelState.symbols[position.row]?.rawSymbol.name;
			if (landed !== symbol) continue;
			const key = `${position.reel}:${position.row}`;
			if (seen.has(key)) continue;
			seen.add(key);
			positions.push(position);
		}
	}
	return positions;
};

const animateSymbols = async ({
	positions,
	lineWins = [],
}: {
	positions: Position[];
	lineWins?: { win: number; positions: Position[] }[];
}) => {
	eventEmitter.broadcast({ type: 'boardShow' });
	await eventEmitter.broadcastAsync({
		type: 'boardWithAnimateSymbols',
		symbolPositions: positions,
		lineWins,
	});
};

const skipped = () => stateBonusSkip.requested;

/** A reel that is about to expand lands as one wild plus the other symbols already on it. */
const withOneWildBeforeExpand = (
	bookEvent: BookEventOfType<'reveal'>,
	bookEvents: BookEvent[],
): BookEventOfType<'reveal'> => {
	const revealIndex = bookEvents.indexOf(bookEvent);
	const keepRowByReel = new Map<number, number>();
	const start = (revealIndex < 0 ? bookEvents.length : revealIndex) + 1;
	for (let index = start; index < bookEvents.length; index++) {
		const next = bookEvents[index];
		if (next.type === 'reveal') break;
		if (next.type === 'newExpandingWilds') {
			for (const wild of next.newWilds) keepRowByReel.set(wild.reel, wild.row);
		}
		if (next.type === 'updateExpandingWilds') {
			for (const wild of next.existingWilds) {
				if (!keepRowByReel.has(wild.reel)) keepRowByReel.set(wild.reel, wild.row);
			}
		}
	}
	const paddingReels = config.paddingReels[bookEvent.gameType];
	const isMaxOrNothing = stateBet.activeBetModeKey.toLowerCase() === 'fuspins';
	// No expanding wild this spin. Other modes keep the board. Max or Nothing
	// still drops visible wilds so a reel that did not expand cannot show one.
	if (keepRowByReel.size === 0 && !isMaxOrNothing) return bookEvent;
	let changed = false;
	const board = bookEvent.board.map((reel, reelIndex) => {
		const keepRow = keepRowByReel.get(reelIndex);
		if (keepRow == null) {
			if (!isMaxOrNothing) return reel;
			const visibleStart = 1;
			const visibleEnd = reel.length - 1;
			const hasVisibleWild = reel.some(
				(symbol, symbolIndex) =>
					symbolIndex >= visibleStart && symbolIndex < visibleEnd && symbol?.name === 'W',
			);
			if (!hasVisibleWild) return reel;
			const padding = paddingReels?.[reelIndex] ?? [];
			let cursor = bookEvent.paddingPositions?.[reelIndex] ?? 0;
			const nextOtherSymbol = () => {
				for (let step = 0; step < padding.length; step++) {
					cursor = (cursor + 1) % padding.length;
					const symbol = padding[cursor];
					if (symbol?.name !== 'W') return { ...symbol };
				}
				return { name: 'L1' as const };
			};
			const nextReel = reel.map((symbol) => ({ ...symbol }));
			for (let symbolIndex = visibleStart; symbolIndex < visibleEnd; symbolIndex++) {
				if (nextReel[symbolIndex]?.name !== 'W') continue;
				nextReel[symbolIndex] = nextOtherSymbol();
				changed = true;
			}
			return nextReel;
		}
		const padding = paddingReels?.[reelIndex] ?? [];
		let cursor = bookEvent.paddingPositions?.[reelIndex] ?? 0;
		const nextOtherSymbol = () => {
			for (let step = 0; step < padding.length; step++) {
				cursor = (cursor + 1) % padding.length;
				const symbol = padding[cursor];
				if (symbol?.name !== 'W') return { ...symbol };
			}
			return { name: 'L1' as const };
		};
		const nextReel = reel.map((symbol) => ({ ...symbol }));
		const visibleStart = 1;
		const visibleEnd = nextReel.length - 1;
		let wildIndex = nextReel[keepRow]?.name === 'W' ? keepRow : -1;
		if (wildIndex < 0) {
			wildIndex = nextReel.findIndex(
				(symbol, symbolIndex) =>
					symbolIndex >= visibleStart && symbolIndex < visibleEnd && symbol?.name === 'W',
			);
		}
		if (wildIndex < 0) return reel;

		// Later Max or Nothing spins always report the wild on the top row. Place it on any visible row.
		let placeAt = wildIndex;
		if (isMaxOrNothing && visibleEnd > visibleStart) {
			placeAt = visibleStart + Math.floor(Math.random() * (visibleEnd - visibleStart));
		}
		if (placeAt !== wildIndex) {
			const displaced = nextReel[placeAt];
			nextReel[placeAt] = nextReel[wildIndex];
			nextReel[wildIndex] = displaced;
			changed = true;
		}
		for (let symbolIndex = visibleStart; symbolIndex < visibleEnd; symbolIndex++) {
			if (symbolIndex === placeAt) continue;
			if (nextReel[symbolIndex]?.name !== 'W') continue;
			nextReel[symbolIndex] = nextOtherSymbol();
			changed = true;
		}
		return nextReel;
	});

	return changed ? { ...bookEvent, board } : bookEvent;
};

const visibleReelLandsWild = (reel: BookEventOfType<'reveal'>['board'][number]) => {
	const visible = reel.length > 2 ? reel.slice(1, -1) : reel;
	return visible.some((symbol) => symbol?.name === 'W' || symbol?.wild);
};

/**
 * Max or Nothing: once the first two reels show a wild, bait each following reel
 * only when the reel before it also shows a wild.
 */
const withMaxOrNothingWildAnticipation = (
	bookEvent: BookEventOfType<'reveal'>,
): BookEventOfType<'reveal'> => {
	if (stateBet.activeBetModeKey.toLowerCase() !== 'fuspins') return bookEvent;
	if (bookEvent.board.length < 3) return bookEvent;

	const landsWild = bookEvent.board.map((reel) => visibleReelLandsWild(reel));
	const anticipation = bookEvent.board.map(() => 0);
	if (landsWild[0] && landsWild[1]) {
		for (let reelIndex = 2; reelIndex < bookEvent.board.length; reelIndex++) {
			if (!landsWild[reelIndex - 1]) break;
			anticipation[reelIndex] = 1;
		}
	}

	const changed = anticipation.some((value, index) => value !== (bookEvent.anticipation[index] ?? 0));
	return changed ? { ...bookEvent, anticipation } : bookEvent;
};

export const bookEventHandlerMap: BookEventHandlerMap<BookEvent, BookEventContext> = {
	reveal: async (bookEvent: BookEventOfType<'reveal'>, { bookEvents }: BookEventContext) => {
		if (skipped()) return;
		const isBonusGame = checkIsMultipleRevealEvents({ bookEvents });
		if (isBonusGame) {
			eventEmitter.broadcast({ type: 'stopButtonEnable' });
			recordBookEvent({ bookEvent });
		}

		stateGame.gameType = bookEvent.gameType;
		// Drop columns before the reels move. Turbo can pass through "spinning"
		// and land in the same turn, so watching that motion misses the clear
		// and the previous spin's wild stays up on a reel that did not land one.
		eventEmitter.broadcast({ type: 'expandingWildsSpinStart' });
		const revealEvent = withOneWildBeforeExpand(bookEvent, bookEvents);
		await stateGameDerived.enhancedBoard.spin({
			revealEvent: withMaxOrNothingWildAnticipation(revealEvent),
			paddingBoard: config.paddingReels[bookEvent.gameType],
		});
		eventEmitter.broadcast({ type: 'soundScatterCounterClear' });
	},
	winInfo: async (bookEvent: BookEventOfType<'winInfo'>) => {
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });

		const bySymbol = new Map<string, typeof bookEvent.wins>();
		for (const win of bookEvent.wins) {
			const group = bySymbol.get(win.symbol) ?? [];
			group.push(win);
			bySymbol.set(win.symbol, group);
		}
		const groups = [...bySymbol.entries()].sort(
			(a, b) => symbolPayRank(a[0]) - symbolPayRank(b[0]),
		);

		try {
			for (const [symbol, wins] of groups) {
				if (skipped()) return;
				const positions = positionsOfSymbol(symbol, wins);
				eventEmitter.broadcast({
					type: 'expandingWildsWin',
					positions: wins.flatMap((win) => win.positions),
				});
				await animateSymbols({
					positions,
					lineWins: wins.map((win) => ({ win: win.win, positions: win.positions })),
				});
			}
		} finally {
			eventEmitter.broadcast({ type: 'winLinesFastReset' });
		}
	},
	setTotalWin: async (bookEvent: BookEventOfType<'setTotalWin'>) => {
		stateBet.winBookEventAmount = bookEvent.amount;
	},
	freeSpinTrigger: async (bookEvent: BookEventOfType<'freeSpinTrigger'>) => {
		showBonusSkip();
		if (skipped()) return;
		await animateSymbols({ positions: bookEvent.positions });
		if (skipped()) return;
		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		if (skipped()) return;
		await eventEmitter.broadcastAsync({ type: 'bonusFly' });
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'freeSpinIntroShow' });
		await eventEmitter.broadcastAsync({
			type: 'freeSpinIntroUpdate',
			totalFreeSpins: bookEvent.totalFs,
		});
		if (skipped()) {
			eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
			return;
		}
		stateGame.gameType = 'freegame';
		eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
		eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
		eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
		eventEmitter.broadcast({
			type: 'freeSpinCounterUpdate',
			current: undefined,
			total: bookEvent.totalFs,
		});
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
		await eventEmitter.broadcastAsync({ type: 'drawerButtonShow' });
		eventEmitter.broadcast({ type: 'drawerFold' });
	},
	updateFreeSpin: async (bookEvent: BookEventOfType<'updateFreeSpin'>) => {
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
		eventEmitter.broadcast({
			type: 'freeSpinCounterUpdate',
			current: bookEvent.amount,
			total: bookEvent.total,
		});
	},
	freeSpinEnd: async (bookEvent: BookEventOfType<'freeSpinEnd'>) => {
		hideBonusSkip();
		const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];

		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		stateGame.gameType = 'basegame';
		eventEmitter.broadcast({ type: 'boardFrameGlowHide' });
		eventEmitter.broadcast({ type: 'freeSpinOutroShow' });
		if (winLevelData.alias !== 'max') {
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_youwon_panel' });
		}
		const outroLevel = showsWinScreen(bookEvent.amount) ? winLevelData : winLevelMap[1];
		if (outroLevel.type === 'big') winLevelSoundsPlay({ winLevelData, keepSoundtrack: true });
		await eventEmitter.broadcastAsync({
			type: 'freeSpinOutroCountUp',
			amount: bookEvent.amount,
			winLevelData: outroLevel,
		});
		if (outroLevel.type === 'big') winLevelSoundsStop(true);
		eventEmitter.broadcast({ type: 'freeSpinOutroHide' });
		eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
		await eventEmitter.broadcastAsync({ type: 'transition' });
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
		await eventEmitter.broadcastAsync({ type: 'drawerUnfold' });
		eventEmitter.broadcast({ type: 'drawerButtonHide' });
	},
	setWin: async (bookEvent: BookEventOfType<'setWin'>, { bookEvents }: BookEventContext) => {
		if (skipped()) return;
		if (!showsWinScreen(bookEvent.amount)) return;
		const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];
		const keepSoundtrack = bonusRoundKeepsSoundtrack(bookEvents);

		eventEmitter.broadcast({ type: 'winShow' });
		winLevelSoundsPlay({ winLevelData, keepSoundtrack });
		await eventEmitter.broadcastAsync({
			type: 'winUpdate',
			amount: bookEvent.amount,
			winLevelData,
		});
		winLevelSoundsStop(keepSoundtrack);
		eventEmitter.broadcast({ type: 'winHide' });
	},
	winCap: async (bookEvent: BookEventOfType<'winCap'>) => {
		await showMaxWin(bookEvent.amount);
	},
	wincap: async (bookEvent: BookEventOfType<'wincap'>) => {
		await showMaxWin(bookEvent.amount);
	},
	newExpandingWilds: async (bookEvent: BookEventOfType<'newExpandingWilds'>) => {
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'expandingWildsShow' });

		const wilds = bookEvent.newWilds.map((newWild) => ({
			reel: newWild.reel,
			row: newWild.row - 1,
			mult: newWild.mult,
		}));

		await eventEmitter.broadcastAsync({
			type: 'expandingWildsNew',
			wilds,
		});
	},
	updateExpandingWilds: async (bookEvent: BookEventOfType<'updateExpandingWilds'>) => {
		if (skipped()) return;
		const wilds = bookEvent.existingWilds.map((existingWild) => ({
			reel: existingWild.reel,
			row: existingWild.row - 1,
			mult: existingWild.mult,
		}));

		await eventEmitter.broadcastAsync({
			type: 'expandingWildsUpdate',
			wilds,
		});
	},
	newStickySymbols: async (bookEvent: BookEventOfType<'newStickySymbols'>) => {
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'stickyBoardShow' });

		const prizes = bookEvent.newPrizes.map((newPrize) => ({
			reel: newPrize.reel,
			row: newPrize.row - 1,
			prize: newPrize.prize,
		}));

		await eventEmitter.broadcastAsync({ type: 'stickyBoardNew', prizes });
	},
	prizeWinInfo: async (bookEvent: BookEventOfType<'prizeWinInfo'>) => {
		if (skipped()) return;
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });

		const prizeWins = bookEvent.wins.map((win) => ({
			reel: win.reel,
			row: win.row - 1,
			prize: win.prize,
		}));

		await eventEmitter.broadcastAsync({ type: 'stickyBoardAnimateSymbols', prizeWins });
	},
	finalWin: async (bookEvent: BookEventOfType<'finalWin'>) => {
		eventEmitter.broadcast({ type: 'stickyBoardHide' });
		eventEmitter.broadcast({ type: 'stickyBoardClear' });
		eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
	},
	// customised
	createBonusSnapshot: async (bookEvent: BookEventOfType<'createBonusSnapshot'>) => {
		const { bookEvents } = bookEvent;

		function findLastBookEvent<T>(type: T) {
			return _.findLast(bookEvents, (bookEvent) => bookEvent.type === type) as
				| BookEventOfType<T>
				| undefined;
		}

		const lastFreeSpinTriggerEvent = findLastBookEvent('freeSpinTrigger' as const);
		const lastUpdateFreeSpinEvent = findLastBookEvent('updateFreeSpin' as const);
		const lastSetTotalWinEvent = findLastBookEvent('setTotalWin' as const);
		const lastUpdateGlobalMultEvent = findLastBookEvent('updateGlobalMult' as const);

		if (lastFreeSpinTriggerEvent) await playBookEvent(lastFreeSpinTriggerEvent, { bookEvents });
		if (lastUpdateFreeSpinEvent) playBookEvent(lastUpdateFreeSpinEvent, { bookEvents });
		if (lastSetTotalWinEvent) playBookEvent(lastSetTotalWinEvent, { bookEvents });
		if (lastUpdateGlobalMultEvent) playBookEvent(lastUpdateGlobalMultEvent, { bookEvents });
	},
};
