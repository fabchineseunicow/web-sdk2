import { stateI18nDerived, stateConfigDerived, stateUrlDerived } from 'state-shared';

const isSocial = () => stateConfigDerived.isSocialCasino() || stateUrlDerived.social();

export const i18nDerived = {
	bet: () => isSocial() ? 'SPIN' : stateI18nDerived.translate('BET'),
	max: () => stateI18nDerived.translate('MAX'),
	betMenu: () => isSocial() ? 'PLAY MENU' : stateI18nDerived.translate('BET MENU'),
	selectYourBet: () => isSocial() ? 'SELECT YOUR PLAY' : stateI18nDerived.translate('SELECT YOUR BET'),
	confirm: () => stateI18nDerived.translate('CONFIRM'),
	masterVolume: () => stateI18nDerived.translate('MASTER VOLUME'),
	musicVolume: () => stateI18nDerived.translate('MUSIC VOLUME'),
	soundEffectVolume: () => stateI18nDerived.translate('SOUND EFFECT VOLUME'),
	autoSpins: () => isSocial() ? 'AUTO PLAY' : stateI18nDerived.translate('AUTO SPINS'),
	numberOfRounds: () => stateI18nDerived.translate('NUMBER OF ROUNDS'),
	advanced: () => stateI18nDerived.translate('ADVANCED'),
	singleWinLimit: () => stateI18nDerived.translate('SINGLE WIN LIMIT'),
	lossLimit: () => stateI18nDerived.translate('LOSS LIMIT'),
	startAutoplay: () => stateI18nDerived.translate('START AUTOPLAY'),
	notification: () => stateI18nDerived.translate('NOTIFICATION'),
	autoSpinsStopInfo: () => isSocial()
		? 'AUTO PLAY HAS STOPPED DUE TO'
		: stateI18nDerived.translate('AUTO PLAY HAS STOPPED DUE TO'),
	insufficientFunds: () => isSocial()
		? 'INSUFFICIENT FUNDS TO PLACE THIS PLAY. PLEASE ADD FUNDS TO YOUR ACCOUNT OR LOWER THE PLAY LEVEL.'
		: stateI18nDerived.translate('INSUFFICIENT FUNDS TO PLACE THIS BET. PLEASE ADD FUNDS TO YOUR ACCOUNT OR LOWER THE BET LEVEL.'),
	lossLimitReached: () => stateI18nDerived.translate('LOSS LIMIT REACHED'),
	singleWinLimitReached: () => stateI18nDerived.translate('SINGLE WIN LIMIT REACHED'),
	settings: () => stateI18nDerived.translate('SETTINGS'),
};
