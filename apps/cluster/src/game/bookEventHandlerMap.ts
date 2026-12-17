import _ from 'lodash';

import { recordBookEvent, checkIsMultipleRevealEvents, type BookEventHandlerMap } from 'utils-book';
import { stateBet } from 'state-shared';

import { eventEmitter } from './eventEmitter';
import { playBookEvent } from './utils';
import { winLevelMap, type WinLevel, type WinLevelData } from './winLevelMap';
import { stateGame, stateGameDerived } from './stateGame.svelte';
import type { BookEvent, BookEventOfType, BookEventContext } from './typesBookEvent';
import type { Position } from './types';

/**
 * ANIMATION WATCHDOG
 * Wraps an async broadcast in a timeout. If the listener (PixiJS/GSAP) 
 * fails to resolve, this prevents the game from freezing.
 */
const broadcastWithTimeout = async (payload: any, timeoutMs = 5000) => {
  const timeoutPromise = new Promise((resolve) => {
    setTimeout(() => {
      console.warn(`⚠️ WATCHDOG: Event "${payload.type}" timed out after ${timeoutMs}ms. Forcing resolve.`);
      resolve(null);
    }, timeoutMs);
  });

  return Promise.race([
    eventEmitter.broadcastAsync(payload),
    timeoutPromise
  ]);
};

const winLevelSoundsPlay = ({ winLevelData }: { winLevelData: WinLevelData }) => {
  if (winLevelData?.alias === 'max') eventEmitter.broadcastAsync({ type: 'uiHide' });
  if (winLevelData?.sound?.sfx) {
    eventEmitter.broadcast({ type: 'soundOnce', name: winLevelData.sound.sfx });
  }
  if (winLevelData?.sound?.bgm) {
    eventEmitter.broadcast({ type: 'soundMusic', name: winLevelData.sound.bgm });
  }
  if (winLevelData?.type === 'big') {
    eventEmitter.broadcast({ type: 'soundLoop', name: 'sfx_bigwin_coinloop' });
  }
};

const winLevelSoundsStop = () => {
  eventEmitter.broadcast({ type: 'soundStop', name: 'sfx_bigwin_coinloop' });
  if (stateBet.activeBetModeKey === 'SUPERSPIN' || stateGame.gameType === 'freegame') {
    eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
  } else {
    eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
  }
  eventEmitter.broadcastAsync({ type: 'uiShow' });
};

const animateSymbols = async ({ positions }: { positions: Position[] }) => {
  console.log('DEBUG: boardWithAnimateSymbols Start', positions);
  eventEmitter.broadcast({ type: 'boardShow' });
  
  // Use timeout safety net here
  await broadcastWithTimeout({
    type: 'boardWithAnimateSymbols',
    symbolPositions: positions,
  });
  
  console.log('DEBUG: boardWithAnimateSymbols End');
};

export const bookEventHandlerMap: BookEventHandlerMap<BookEvent, BookEventContext> = {
  reveal: async (bookEvent: BookEventOfType<'reveal'>, { bookEvents }: BookEventContext) => {
    console.group('🔍 EVENT: Reveal');
    eventEmitter.broadcast({ type: 'tumbleWinAmountReset' });
    const isBonusGame = checkIsMultipleRevealEvents({ bookEvents });
    if (isBonusGame) {
      eventEmitter.broadcast({ type: 'stopButtonEnable' });
      recordBookEvent({ bookEvent });
    }

    stateGame.gameType = bookEvent.gameType;
    await stateGameDerived.enhancedBoard.spin({ revealEvent: bookEvent });
    eventEmitter.broadcast({ type: 'soundScatterCounterClear' });
    console.groupEnd();
  },

  winInfo: async (bookEvent: BookEventOfType<'winInfo'>) => {
    console.group('💰 EVENT: winInfo');
    try {
      const promise1 = async () => {
        eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
        await animateSymbols({ positions: _.flatten(bookEvent.wins.map((win) => win.positions)) });
      };

      const promise2 = async () => {
        console.log('DEBUG: showClusterWinAmounts Start');
        await broadcastWithTimeout({
          type: 'showClusterWinAmounts',
          wins: bookEvent.wins.map((win) => ({
            win: win.meta.winWithoutMult,
            mult: win.meta.globalMult,
            result: win.meta.winWithoutMult * win.meta.globalMult,
            reel: win.meta.overlay.reel,
            row: win.meta.overlay.row,
          })),
        });
        console.log('DEBUG: showClusterWinAmounts End');
      };

      await Promise.all([promise1(), promise2()]);
    } catch (e) {
      console.error("CRITICAL: winInfo failed to process", e);
    } finally {
      console.groupEnd();
    }
  },

  updateTumbleWin: async (bookEvent: BookEventOfType<'updateTumbleWin'>) => {
    if (bookEvent.amount > 0) {
      eventEmitter.broadcast({ type: 'tumbleWinAmountShow' });
      eventEmitter.broadcast({
        type: 'tumbleWinAmountUpdate',
        amount: bookEvent.amount,
        animate: false,
      });
    }
  },

  setTotalWin: async (bookEvent: BookEventOfType<'setTotalWin'>) => {
    stateBet.winBookEventAmount = bookEvent.amount;
  },

  freeSpinTrigger: async (bookEvent: BookEventOfType<'freeSpinTrigger'>) => {
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
    await animateSymbols({ positions: bookEvent.positions });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_superfreespin' });
    await eventEmitter.broadcastAsync({ type: 'uiHide' });
    await eventEmitter.broadcastAsync({ type: 'transition' });
    eventEmitter.broadcast({ type: 'freeSpinIntroShow' });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'jng_intro_fs' });
    eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
    await eventEmitter.broadcastAsync({
      type: 'freeSpinIntroUpdate',
      totalFreeSpins: bookEvent.totalFs,
    });
    stateGame.gameType = 'freegame';
    eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
    eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
    eventEmitter.broadcast({ type: 'globalMultiplierShow' });
    await eventEmitter.broadcastAsync({
      type: 'globalMultiplierUpdate',
      multiplier: 1,
    });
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

  freeSpinRetrigger: async (bookEvent: BookEventOfType<'freeSpinTrigger'>) => {
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
    await animateSymbols({ positions: bookEvent.positions });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_superfreespin' });
    await eventEmitter.broadcastAsync({ type: 'uiHide' });
    await eventEmitter.broadcastAsync({ type: 'transition' });
    eventEmitter.broadcast({ type: 'freeSpinIntroShow' });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'jng_intro_fs' });
    eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
    await eventEmitter.broadcastAsync({
      type: 'freeSpinIntroUpdate',
      totalFreeSpins: bookEvent.totalFs,
    });
    stateGame.gameType = 'freegame';
    eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
    eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
    eventEmitter.broadcast({ type: 'globalMultiplierShow' });
    await eventEmitter.broadcastAsync({
      type: 'globalMultiplierUpdate',
      multiplier: 1,
    });
    eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
    eventEmitter.broadcast({
      type: 'freeSpinCounterUpdate',
      current: undefined,
      total: bookEvent.totalFs,
    });
    await eventEmitter.broadcastAsync({ type: 'uiShow' });
  },

  updateFreeSpin: async (bookEvent: BookEventOfType<'updateFreeSpin'>) => {
    eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
    eventEmitter.broadcast({
      type: 'freeSpinCounterUpdate',
      current: bookEvent.amount,
      total: bookEvent.total,
    });
  },

  updateGlobalMult: async (bookEvent: BookEventOfType<'updateGlobalMult'>) => {
    eventEmitter.broadcast({ type: 'globalMultiplierShow' });
    if (bookEvent.globalMult === 1) {
      eventEmitter.broadcast({ type: 'tumbleWinAmountReset' });
    }
    await eventEmitter.broadcastAsync({
      type: 'globalMultiplierUpdate',
      multiplier: bookEvent.globalMult,
    });
  },

  freeSpinEnd: async (bookEvent: BookEventOfType<'freeSpinEnd'>) => {
    const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];

    await eventEmitter.broadcastAsync({ type: 'uiHide' });
    stateGame.gameType = 'basegame';
    eventEmitter.broadcast({ type: 'boardFrameGlowHide' });
    eventEmitter.broadcast({ type: 'globalMultiplierHide' });
    eventEmitter.broadcast({ type: 'freeSpinOutroShow' });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_youwon_panel' });
    winLevelSoundsPlay({ winLevelData });
    await eventEmitter.broadcastAsync({
      type: 'freeSpinOutroCountUp',
      amount: bookEvent.amount,
      winLevelData,
    });
    winLevelSoundsStop();
    eventEmitter.broadcast({ type: 'freeSpinOutroHide' });
    eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
    eventEmitter.broadcast({ type: 'globalMultiplierHide' });
    eventEmitter.broadcast({ type: 'tumbleWinAmountHide' });
    await eventEmitter.broadcastAsync({ type: 'transition' });
    await eventEmitter.broadcastAsync({ type: 'uiShow' });
    await eventEmitter.broadcastAsync({ type: 'drawerUnfold' });
    eventEmitter.broadcast({ type: 'drawerButtonHide' });
  },

  tumbleBoard: async (bookEvent: BookEventOfType<'tumbleBoard'>) => {
    console.group('💥 EVENT: tumbleBoard');
    eventEmitter.broadcast({ type: 'boardHide' });
    eventEmitter.broadcast({ type: 'tumbleBoardShow' });
    eventEmitter.broadcast({ type: 'tumbleBoardInit', addingBoard: bookEvent.newSymbols });
    eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_explosion_b' });
    
    await broadcastWithTimeout({
      type: 'tumbleBoardExplode',
      explodingPositions: bookEvent.explodingSymbols,
    });

    eventEmitter.broadcast({ type: 'tumbleBoardRemoveExploded' });
    await broadcastWithTimeout({ type: 'tumbleBoardSlideDown' });

    eventEmitter.broadcast({
      type: 'boardSettle',
      board: stateGameDerived
        .tumbleBoardCombined()
        .map((tumbleReel) => tumbleReel.map((tumbleSymbol) => tumbleSymbol.rawSymbol)),
    });
    eventEmitter.broadcast({ type: 'tumbleBoardReset' });
    eventEmitter.broadcast({ type: 'tumbleBoardHide' });
    eventEmitter.broadcast({ type: 'boardShow' });
    console.groupEnd();
  },

  setWin: async (bookEvent: BookEventOfType<'setWin'>) => {
    const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];

    eventEmitter.broadcast({ type: 'winShow' });
    winLevelSoundsPlay({ winLevelData });
    await eventEmitter.broadcastAsync({
      type: 'winUpdate',
      amount: bookEvent.amount,
      winLevelData,
    });
    winLevelSoundsStop();
    eventEmitter.broadcast({ type: 'winHide' });
  },

  updateGrid: async (bookEvent: BookEventOfType<'updateGrid'>) => {
    eventEmitter.broadcast({ type: 'multiplierGridShow' });
    eventEmitter.broadcast({ type: 'multiplierGridUpdate', grid: bookEvent.gridMultipliers });
  },

  finalWin: async (bookEvent: BookEventOfType<'finalWin'>) => {
    eventEmitter.broadcast({ type: 'multiplierGridClear' });
    eventEmitter.broadcast({ type: 'multiplierGridHide' });
    eventEmitter.broadcast({ type: 'globalMultiplierHide' });
    eventEmitter.broadcast({ type: 'tumbleWinAmountHide' });
  },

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