import { createLayout, desktopHudLayout, setReelFrameSize } from 'utils-layout';

import { BOARD_SIZES } from './constants';
import { reelFrameForBoard } from './reelFrame';

const reelFrame = reelFrameForBoard(BOARD_SIZES.width, BOARD_SIZES.height);
setReelFrameSize(reelFrame.width, reelFrame.height);

export const { stateLayout, stateLayoutDerived } = createLayout({
	backgroundRatio: {
		normal: 2039 / 1000,
		portrait: 1242 / 2208,
	},
	mainSizesMap: {
		desktop: { width: 1422, height: 800 },
		tablet: { width: 1000, height: 1000 },
		landscape: { width: 1600, height: 900 },
		portrait: { width: 800, height: 1422 },
	},
});

const baseMainLayout = stateLayoutDerived.mainLayout;

stateLayoutDerived.mainLayout = () => {
	const base = baseMainLayout();
	if (stateLayoutDerived.layoutType() !== 'desktop') return base;

	const { width, height } = stateLayoutDerived.canvasSizes();
	const hud = desktopHudLayout(width, height);

	return { ...base, scale: hud.reel.scale };
};
