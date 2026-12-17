import { stateI18nDerived, stateUrlDerived, stateConfigDerived } from 'state-shared';

const isSocial = () => stateConfigDerived.isSocialCasino() || stateUrlDerived.social();

export const i18nDerived = {
	audio: () => stateI18nDerived.translate('AUDIO'),
	balance: () => stateI18nDerived.translate('BALANCE'),
	win: () => stateI18nDerived.translate('WIN'),
	bet: () => isSocial() ? 'SPIN' : stateI18nDerived.translate('BET'),
	stop: () => stateI18nDerived.translate('STOP'),
	buyBonus: () => isSocial() ? 'PLAY BONUS' : stateI18nDerived.translate('BUY BONUS'),
	disable: () => stateI18nDerived.translate('DISABLE'),
	freeSpins: () => stateI18nDerived.translate('FREE SPINS'),
	decrease: () => stateI18nDerived.translate('-'),
	increase: () => stateI18nDerived.translate('+'),
	menu: () => stateI18nDerived.translate('MENU'),
	turbo: () => stateI18nDerived.translate('TURBO'),
	autoSpin: () => isSocial() ? 'AUTO PLAY' : stateI18nDerived.translate('AUTO SPIN'),
	payTable: () => stateI18nDerived.translate('PAYTABLE'),
	info: () => stateI18nDerived.translate('INFO'),
	settings: () => stateI18nDerived.translate('SETTINGS'),
	soundOn: () => stateI18nDerived.translate('SOUND ON'),
	soundOff: () => stateI18nDerived.translate('SOUND OFF'),
	menuExit: () => stateI18nDerived.translate('EXIT'),
	replay: () => 'REPLAY',
};
