import _ from 'lodash';
import { stateBet } from 'state-shared';
import { createPlayBookUtils } from 'utils-book';
import { createGetEmptyPaddedBoard } from 'utils-slots';

import { SYMBOL_SIZE, REEL_PADDING, SYMBOL_INFO_MAP, BOARD_DIMENSIONS } from './constants';
import { eventEmitter } from './eventEmitter';
import type { Bet, BookEventOfType } from './typesBookEvent';
import { bookEventHandlerMap } from './bookEventHandlerMap';
import type { RawSymbol, SymbolState } from './types';

// general utils
export const { getEmptyBoard } = createGetEmptyPaddedBoard({ reelsDimensions: BOARD_DIMENSIONS });
export const { playBookEvent, playBookEvents } = createPlayBookUtils({ bookEventHandlerMap });
export const playBet = async (bet: Bet) => {
  stateBet.winBookEventAmount = 0;
  await playBookEvents(bet.state);
  eventEmitter.broadcast({ type: 'stopButtonEnable' });
};

// resume bet logic
const BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT = [
  'updateGlobalMult', 'freeSpinTrigger', 'updateFreeSpin', 'setTotalWin',
];

export const convertTorResumableBet = (betToResume: Bet) => {
  const resumingIndex = Number(betToResume.event);
  const bookEventsBeforeResume = betToResume.state.filter((_, idx) => idx < resumingIndex);
  const bookEventsAfterResume = betToResume.state.filter((_, idx) => idx >= resumingIndex);

  const bookEventToCreateSnapshot: BookEventOfType<'createBonusSnapshot'> = {
    index: 0,
    type: 'createBonusSnapshot',
    bookEvents: bookEventsBeforeResume.filter((ev) => BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT.includes(ev.type)),
  };

  return { ...betToResume, state: [bookEventToCreateSnapshot, ...bookEventsAfterResume] };
};

// coordinate utils
export const getSymbolX = (reelIndex: number) => SYMBOL_SIZE * (reelIndex + REEL_PADDING);
export const getSymbolY = (symbolIndexOfBoard: number) => (symbolIndexOfBoard + 0.5) * SYMBOL_SIZE;

// FIX: Added back defensive multiplier checks
export const getSymbolKey = ({ rawSymbol }: { rawSymbol: RawSymbol }) => {
  if (!rawSymbol || !rawSymbol.name) return 'L4';
  if (rawSymbol.multiplier !== undefined && rawSymbol.multiplier > 1) {
    const multiKey = `${rawSymbol.name}_${rawSymbol.multiplier}`;
    return (multiKey in SYMBOL_INFO_MAP ? multiKey : rawSymbol.name) as keyof typeof SYMBOL_INFO_MAP;
  }
  return rawSymbol.name as keyof typeof SYMBOL_INFO_MAP;
};

export const getSymbolInfo = ({ rawSymbol, state }: { rawSymbol: RawSymbol; state: SymbolState }) => {
  const symbolKey = getSymbolKey({ rawSymbol });
  const info = SYMBOL_INFO_MAP[symbolKey];
  if (!info) return SYMBOL_INFO_MAP['L4'][state] || SYMBOL_INFO_MAP['L4']['static'];
  return info[state] || info['static'];
};