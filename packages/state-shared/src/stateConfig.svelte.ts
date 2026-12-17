import { stateUrlDerived } from './stateUrl.svelte';

export const stateConfig = $state({
	jurisdiction: {
		socialCasino: false,
		disabledFullscreen: false,
		disabledTurbo: false,
		disabledSuperTurbo: false,
		disabledAutoplay: false,
		disabledSlamstop: false,
		disabledSpacebar: false,
		disabledBuyFeature: false,
		displayNetPosition: false,
		displayRTP: false,
		displaySessionTimer: false,
		minimumRoundDuration: 0,
	},
	defaultBetLevel: 0,
	betAmountOptions: [1, 5, 25, 50, 75, 100, 200, 500, 800, 1000],
	betMenuOptions: [1, 5, 25, 50, 75, 100, 200, 500, 800, 1000],
});

export const stateConfigDerived = {
	isSocialCasino: () => stateUrlDerived.social() || stateConfig.jurisdiction.socialCasino,
	isSpacebarDisabled: () => stateConfig.jurisdiction.disabledSpacebar,
	isAutoplayDisabled: () => stateConfig.jurisdiction.disabledAutoplay,
	isBuyFeatureDisabled: () => stateConfig.jurisdiction.disabledBuyFeature,
	isTurboDisabled: () => stateConfig.jurisdiction.disabledTurbo,
	isSlamstopDisabled: () => stateConfig.jurisdiction.disabledSlamstop,
};
