import type { Snippet } from 'svelte';

import type { ButtonProps } from 'components-pixi';

export type EmitterEventUi =
	| { type: 'hotKeySpace' }
	| { type: 'hotKeyEscape' }
	| { type: 'stopButtonClick' }
	| { type: 'stopButtonEnable' }
	| { type: 'anticipationSkip' }
	| { type: 'uiShow' }
	| { type: 'uiHide' }
	| { type: 'drawerUnfold' }
	| { type: 'drawerFold' }
	| { type: 'drawerButtonShow' }
	| { type: 'drawerButtonHide' }
	// sound
	| { type: 'soundBetMode'; betModeKey: string }
	| { type: 'soundPressGeneral' }
	| { type: 'soundPressBet' }
	// bet services
	| { type: 'resumeBet' }
	| { type: 'autoBet' }
	| { type: 'bet' };

export type ButtonIcon =
	| 'decrease'
	| 'increase'
	| 'menu'
	| 'turbo'
	| 'autoSpin'
	| 'payTable'
	| 'info'
	| 'settings'
	| 'soundOn'
	| 'soundOff'
	| 'menuExit';

export type UiButtonProps = Partial<ButtonProps> & {
	displaySize?: { width: number; height: number };
	hideActiveBadge?: boolean;
};

export type LayoutUiProps = {
	gameName: Snippet;
	logo: Snippet;
	amountBalance: Snippet<[{ stacked?: boolean; labelFontSize?: number; valueFontSize?: number }]>;
	amountWin: Snippet<[{ stacked?: boolean; labelFontSize?: number; valueFontSize?: number }]>;
	amountBet: Snippet<[{ stacked?: boolean }]>;
	buttonBuyBonus: Snippet<[UiButtonProps]>;
	buttonBet: Snippet<[UiButtonProps]>;
	buttonTurbo: Snippet<[UiButtonProps]>;
	buttonAutoSpin: Snippet<[UiButtonProps]>;
	buttonIncrease: Snippet<[UiButtonProps]>;
	buttonDecrease: Snippet<[UiButtonProps]>;
	buttonMenu: Snippet<[UiButtonProps]>;
	buttonMenuClose: Snippet<[Partial<ButtonProps>]>;
	buttonPayTable: Snippet<[Partial<ButtonProps>]>;
	buttonGameRules: Snippet<[Partial<ButtonProps>]>;
	buttonSettings: Snippet<[Partial<ButtonProps>]>;
	buttonSoundSwitch: Snippet<[Partial<ButtonProps>]>;
};
