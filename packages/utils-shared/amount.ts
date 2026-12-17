import { stateI18n } from 'state-shared';

import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
import { stateBet } from 'state-shared';

const NO_LOCALISATION_CURRENCY_MAP: Record<string, string> = {
  XGC: 'GC',
  XSC: 'SC',
  XEC: 'SC',
  GC: 'GC',
  SC: 'SC',
};

export const bookEventAmountToBetAmountMultiplier = (bookEventAmount: number) =>
  bookEventAmount / BOOK_AMOUNT_MULTIPLIER;

export const bookEventAmountToNormalisedAmount = (bookEventAmount: number) => {
  const betAmountMultiplier = bookEventAmountToBetAmountMultiplier(bookEventAmount);
  return stateBet.wageredBetAmount * betAmountMultiplier;
};

export const numberToFloat = (value: number) => Number.parseFloat(`${value}`);

const CURRENCY_FRACTION_DIGITS = 2;

export const numberToCurrencyString = (value: number) => {
  const currency = stateBet.currency;
  const amount = numberToFloat(value);

  if (currency in NO_LOCALISATION_CURRENCY_MAP) {
    return `${NO_LOCALISATION_CURRENCY_MAP[currency]} ${amount.toFixed(CURRENCY_FRACTION_DIGITS)}`;
  }

  try {
    return stateI18n.i18n.number(amount, {
      minimumFractionDigits: CURRENCY_FRACTION_DIGITS,
      maximumFractionDigits: CURRENCY_FRACTION_DIGITS,
      style: 'currency',
      currency,
    });
  } catch {
    return `${amount.toFixed(CURRENCY_FRACTION_DIGITS)} ${currency}`;
  }
};

export const bookEventAmountToCurrencyString = (bookEventAmount: number) => {
  const normalisedAmount = bookEventAmountToNormalisedAmount(bookEventAmount);
  return numberToCurrencyString(normalisedAmount);
};
