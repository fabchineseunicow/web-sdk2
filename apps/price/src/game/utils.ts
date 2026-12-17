import _ from 'lodash';
import { stateBet } from 'state-shared';
import { createPlayBookUtils } from 'utils-book';
import { createGetEmptyPaddedBoard } from 'utils-slots';

import { SYMBOL_SIZE, SYMBOL_PITCH_Y, REEL_PADDING, REEL_GAP, SYMBOL_INFO_MAP, BOARD_DIMENSIONS } from './constants';
import { eventEmitter } from './eventEmitter';
import type { Bet, BookEvent, BookEventOfType } from './typesBookEvent';
import { bookEventHandlerMap } from './bookEventHandlerMap';
import { beginBonusRound, endBonusRound, shouldSkipBookEvent, stateBonusSkip } from './bonusSkip.svelte';
import { stateGameDerived } from './stateGame.svelte';
import type { RawSymbol, SymbolState } from './types';

// general utils
export const { getEmptyBoard } = createGetEmptyPaddedBoard({ reelsDimensions: BOARD_DIMENSIONS });
export const { playBookEvent, playBookEvents } = createPlayBookUtils({ bookEventHandlerMap });

const settleSkippedBonus = (bookEvents: BookEvent[]) => {
	const lastReveal = _.findLast(bookEvents, (bookEvent) => bookEvent.type === 'reveal');
	if (lastReveal?.type === 'reveal') {
		stateGameDerived.enhancedBoard.stop();
		stateGameDerived.enhancedBoard.settle(lastReveal.board);
	}
	eventEmitter.broadcast({ type: 'expandingWildsClear' });
	eventEmitter.broadcast({ type: 'stickyBoardHide' });
	eventEmitter.broadcast({ type: 'stickyBoardClear' });
	eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
	eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
	eventEmitter.broadcast({ type: 'winHide' });
};

export const playBet = async (bet: Bet) => {
	stateBet.winBookEventAmount = 0;
	beginBonusRound(bet.state);
	let settledSkip = false;
	try {
		for (const bookEvent of bet.state) {
			if (shouldSkipBookEvent(bookEvent.type)) continue;
			if (stateBonusSkip.requested && !settledSkip && bookEvent.type === 'freeSpinEnd') {
				settleSkippedBonus(bet.state);
				settledSkip = true;
			}
			await playBookEvent(bookEvent, { bookEvents: bet.state });
		}
	} finally {
		endBonusRound();
	}
	eventEmitter.broadcast({ type: 'stopButtonEnable' });
};

// resume bet
const BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT = [
	'updateGlobalMult',
	'freeSpinTrigger',
	'updateFreeSpin',
	'setTotalWin',
];

export const convertTorResumableBet = (betToResume: Bet) => {
	const parsedEvent = Number(betToResume.event);
	const resumingIndex = Number.isFinite(parsedEvent) ? parsedEvent : 0;
	const bookEventsBeforeResume = betToResume.state.filter(
		(_, eventIndex) => eventIndex < resumingIndex,
	);
	const bookEventsAfterResume = betToResume.state.filter(
		(_, eventIndex) => eventIndex >= resumingIndex,
	);

	const bookEventToCreateSnapshot: BookEventOfType<'createBonusSnapshot'> = {
		index: 0,
		type: 'createBonusSnapshot',
		bookEvents: bookEventsBeforeResume.filter((bookEvent) =>
			BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT.includes(bookEvent.type),
		),
	};

	const stateToResume = [bookEventToCreateSnapshot, ...bookEventsAfterResume];

	return { ...betToResume, state: stateToResume };
};

// other utils
export const getSymbolX = (reelIndex: number) =>
	REEL_PADDING * SYMBOL_SIZE + reelIndex * (SYMBOL_SIZE + REEL_GAP);
export const getSymbolY = (symbolIndexOfBoard: number) => (symbolIndexOfBoard + 0.5) * SYMBOL_PITCH_Y;

export const getSymbolInfo = ({
	rawSymbol,
	state,
}: {
	rawSymbol: RawSymbol;
	state: SymbolState;
}) => {
	return SYMBOL_INFO_MAP[rawSymbol.name][state];
};
