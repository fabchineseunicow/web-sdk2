import type { BaseBet } from 'utils-bet';
import { stateMeta } from './stateMeta.svelte';
import { stateConfig } from './stateConfig.svelte';

export type Currency = string;
export type BetToResume = BaseBet | null;
export type BetModeKey = string;

const CURRENCY_DEFAULTS: Record<string, number> = {
  USD: 1.00, JPY: 100, MXN: 10, ARS: 1000, EUR: 1.00, AED: 5.00,
  CAD: 1.00, CLP: 500, CNY: 10.00, CRC: 500, IDR: 10000, INR: 100,
  KRW: 1000, KWD: 0.25, MYR: 1.00, NGN: 1000, NZD: 1.00, PEN: 2.00,
  PHP: 20.00, PKR: 400, PLN: 2.00, QAR: 4.00, RUB: 100, SAR: 4.00,
  TND: 1.00, TRY: 40.00, TWD: 10.00, VND: 10000
};

// Internal tracker to ensure we only auto-snap once per currency change
let lastInitializedCurrency = $state('');

export const stateBet = $state({
  currency: 'USD' as Currency,
  balanceAmount: 0,
  betAmount: 1, 
  wageredBetAmount: 1,
  betToResume: null as BetToResume,
  replayRound: null as BetToResume,
  activeBetModeKey: 'BASE' as BetModeKey,
  winBookEventAmount: 0,
  autoSpinsLoss: 0,
  autoSpinsCounter: 0,
  autoSpinsLossLimitAmount: Infinity,
  autoSpinsSingleWinLimitAmount: Infinity,
  isSpaceHold: false,
  isTurbo: false,
});

/**
 * FIXED REACTIVE SNAP
 * We now track the currency specifically to ensure that even if '1' is a valid bet,
 * we still force the jump to the required currency default (like MXN 10).
 */
$effect.root(() => {
  $effect(() => {
    const options = stateConfig.betAmountOptions;
    const currentCurrency = stateBet.currency;

    if (options && options.length > 0) {
      if (lastInitializedCurrency !== currentCurrency) {
        lastInitializedCurrency = currentCurrency;

        // Keep restored round/replay amounts even if they are not a listed step.
        if (stateBet.betToResume || stateBet.replayRound) return;
        if (options.includes(stateBet.betAmount)) return;

        const rgsDefault = stateConfig.defaultBetLevel;
        const currencyDefault = CURRENCY_DEFAULTS[currentCurrency];
        const targetDefault =
          rgsDefault > 0 && options.includes(rgsDefault)
            ? rgsDefault
            : currencyDefault !== undefined && options.includes(currencyDefault)
              ? currencyDefault
              : options[0];

        stateBet.betAmount = targetDefault;
      }
    }
  });
});

const correctBetAmount = (value: number) => {
  const options = stateConfig.betAmountOptions;
  if (!options || options.length === 0) return value;

  const min = options[0];
  const max = options[options.length - 1];

  if (value < min) return min;
  if (value > max) return max;

  return options.reduce((prev, curr) => 
    Math.abs(curr - value) < Math.abs(prev - value) ? curr : prev
  );
};

const setBetAmount = (value: number) => {
  stateBet.betAmount = correctBetAmount(value);
};

const updateBetAmount = (update: (value: number) => number) => {
  stateBet.betAmount = correctBetAmount(update(stateBet.betAmount));
};

let isTurboLocked = false;

const updateIsTurbo = (value: boolean, options: { persistent: boolean }) => {
  const { persistent } = options;
  if (!persistent && isTurboLocked) return;
  if (persistent) isTurboLocked = value;
  stateBet.isTurbo = value;
};

const activeBetMode = () => 
  stateMeta.betModeMeta?.[stateBet.activeBetModeKey.toUpperCase()]
  ?? stateMeta.betModeMeta?.[stateBet.activeBetModeKey.toLowerCase()]
  ?? null;

const isContinuousBet = () => stateBet.autoSpinsCounter > 1 || stateBet.isSpaceHold;
const timeScale = () => (stateBet.isTurbo ? 2 : 1);

const betCostMultiplier = () => {
  const mode = activeBetMode();
  return mode?.type === 'activate' ? mode.costMultiplier : 1;
};

const baseBetModeKey = () =>
  stateMeta.betModeMeta.base?.mode ?? stateMeta.betModeMeta.BASE?.mode ?? 'BASE';

const betCost = () => stateBet.betAmount * betCostMultiplier();
const isBetCostAvailable = () => betCost() > 0 && betCost() <= stateBet.balanceAmount;
const hasAutoBetCounter = () => stateBet.autoSpinsCounter !== 0;

export const stateBetDerived = {
  setBetAmount,
  updateBetAmount,
  updateIsTurbo,
  activeBetMode,
  isContinuousBet,
  timeScale,
  betCostMultiplier,
  baseBetModeKey,
  betCost,
  isBetCostAvailable,
  hasAutoBetCounter,
};