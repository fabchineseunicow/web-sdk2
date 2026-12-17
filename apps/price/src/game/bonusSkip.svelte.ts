import { bookEventAmountToBetAmountMultiplier } from 'utils-shared/amount';

import { eventEmitter } from './eventEmitter';
import type { BookEvent } from './typesBookEvent';

/** Book amount 100 is 1x the base bet sent with the play request. */
export const BIG_WIN_SKIP_MULTIPLIER = 300;

const KEEP_WHEN_SKIPPED = new Set(['setTotalWin', 'freeSpinEnd', 'finalWin']);

export const stateBonusSkip = $state({
	visible: false,
	confirmOpen: false,
	requested: false,
	finalMultiplier: 0,
});

let hasFreeSpinEnd = false;

export const beginBonusRound = (bookEvents: BookEvent[]) => {
	const freeSpinEnd = bookEvents.find((bookEvent) => bookEvent.type === 'freeSpinEnd');
	hasFreeSpinEnd = Boolean(freeSpinEnd);
	stateBonusSkip.finalMultiplier =
		freeSpinEnd?.type === 'freeSpinEnd'
			? bookEventAmountToBetAmountMultiplier(freeSpinEnd.amount)
			: 0;
	stateBonusSkip.visible = false;
	stateBonusSkip.confirmOpen = false;
	stateBonusSkip.requested = false;
};

export const showBonusSkip = () => {
	if (hasFreeSpinEnd && !stateBonusSkip.requested) stateBonusSkip.visible = true;
};

export const hideBonusSkip = () => {
	stateBonusSkip.visible = false;
	stateBonusSkip.confirmOpen = false;
};

export const endBonusRound = () => {
	hideBonusSkip();
	stateBonusSkip.requested = false;
	hasFreeSpinEnd = false;
};

export const shouldSkipBookEvent = (type: string) =>
	stateBonusSkip.requested && !KEEP_WHEN_SKIPPED.has(type);

export const requestBonusSkip = () => {
	if (!stateBonusSkip.visible || stateBonusSkip.requested) return;
	if (stateBonusSkip.finalMultiplier > BIG_WIN_SKIP_MULTIPLIER) {
		stateBonusSkip.confirmOpen = true;
		return;
	}
	confirmBonusSkip();
};

export const confirmBonusSkip = () => {
	stateBonusSkip.confirmOpen = false;
	stateBonusSkip.visible = false;
	stateBonusSkip.requested = true;
	eventEmitter.broadcast({ type: 'bonusSkip' });
};

export const cancelBonusSkip = () => {
	stateBonusSkip.confirmOpen = false;
};
