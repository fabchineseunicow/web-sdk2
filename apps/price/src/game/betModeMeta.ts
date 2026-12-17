import type { BetModeData, BetModeMeta } from 'state-shared';

const emptyAssets = {
	icon: '',
	dialogImage: '',
	dialogVolatility: '',
	volatility: '',
	button: '',
};

const mode = (
	name: string,
	costMultiplier: number,
	type: BetModeData['type'],
	title: string,
	description: string,
	button: string,
): BetModeData => ({
	mode: name,
	costMultiplier,
	type,
	parent: '',
	children: '',
	maxWin: 20000,
	assets: emptyAssets,
	text: {
		title,
		description,
		dialog: description,
		button,
		betAmountLabel: title,
		tickerIdle: type === 'activate' ? `${title} IS ACTIVE` : 'PLACE YOUR BET',
		tickerSpin: type === 'buy' ? `${title} ACTIVATED` : 'GOOD LUCK',
	},
});

/** Modes from the Expanding Wilds math config. Hidden is not sold on its own. */
export const BET_MODE_META: BetModeMeta = {
	base: mode('base', 1, 'default', 'BASE', '', ''),
	regular: mode(
		'regular',
		150,
		'buy',
		'REGULAR BONUS',
		'10 free spins.',
		'BUY',
	),
	super: mode(
		'super',
		300,
		'buy',
		'SUPER BONUS',
		'12 free spins with 1 guaranteed expanding wild.',
		'BUY',
	),
	mystery: mode(
		'mystery',
		500,
		'activate',
		'MYSTERY',
		'500x Base Play\nHighest chance for Epic Bonus.\n50% Super Bonus\n10% Epic Bonus\n40% No Bonus',
		'ACTIVATE',
	),
	superspin: mode(
		'superspin',
		3,
		'activate',
		'EXTRA CHANCE',
		'3x Base Play\n5x Chance to Trigger all Bonuses',
		'ACTIVATE',
	),
	fuspins: mode(
		'fuspins',
		1000,
		'activate',
		'MAX OR NOTHING',
		'1000x Base Play\nFirst 2 Reels Guaranteed\nLand Expanding Wilds on all 5 Reels for Max Win',
		'ACTIVATE',
	),
};
