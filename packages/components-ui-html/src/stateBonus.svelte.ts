import { stateMeta } from 'state-shared';

export const stateBonus = $state({
	selectedBetModeKey: 'BASE',
});

export const stateBonusDerived = {
	selectedBetModeData: () => {
		const key = stateBonus.selectedBetModeKey;
		return (
			stateMeta.betModeMeta[key] ??
			stateMeta.betModeMeta[key.toUpperCase()] ??
			stateMeta.betModeMeta[key.toLowerCase()]
		);
	},
};
