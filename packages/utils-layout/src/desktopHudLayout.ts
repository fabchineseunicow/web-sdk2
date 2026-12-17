export type DesktopHudLayout = {
	gap: number;
	bonusLeft: number;
	bonusTop: number;
	bonusW: number;
	bonusH: number;
	bonusCenterX: number;
	bonusCenterY: number;
	menuX: number;
	menuY: number;
	menuSize: number;
	balanceX: number;
	balanceY: number;
	winX: number;
	winY: number;
	labelFont: number;
	valueFont: number;
	spinX: number;
	spinY: number;
	spinSize: number;
	sideX: number;
	sideOffset: number;
	sideSize: number;
	betX: number;
	betY: number;
	decreaseX: number;
	increaseX: number;
	stepperSize: number;
	betFont: number;
	reel: {
		centerX: number;
		centerY: number;
		scale: number;
		width: number;
		height: number;
	};
};

// Reel house in layout units. Price replaces this with the drawn neon frame.
const DEFAULT_REEL_FRAME = { width: 562.5, height: 540 };
let reelFrameSize = { ...DEFAULT_REEL_FRAME };

export const setReelFrameSize = (width: number, height: number) => {
	reelFrameSize = { width, height };
};

// Drawn sizes. These are the final on-screen pixels, not a scale on a smaller bitmap.
// Bonus frame is the 412×430 bake drawn at half. Spin art is 288px, drawn at half.
const REF = {
	bonusW: 206,
	bonusH: 215,
	menu: 75,
	spin: 144,
	side: 73,
	stepper: 41,
	valueFont: 32,
	labelFont: 19.2,
	betFont: 27,
	innerGap: 12,
	sideGap: 24,
	stackGap: 8,
	reelH: 900,
};

type Group = {
	boxW: number;
	boxH: number;
	contentTop: number;
	reelTop: number;
	reelLeft: number;
	reelW: number;
	reelH: number;
	menuX: number;
	menuY: number;
	bonusLeft: number;
	bonusCenterY: number;
	balanceX: number;
	rowY: number;
	winX: number;
	spinX: number;
	spinY: number;
	sideX: number;
	sideOffset: number;
	decreaseX: number;
	increaseX: number;
};

/** Controls stay at REF pixels. Only the reel height changes, so the bonus does not shrink. */
const groupAt = (reelH: number): Group => {
	const reelW = reelH * (reelFrameSize.width / reelFrameSize.height);
	const {
		bonusW,
		bonusH,
		menu,
		spin,
		side,
		stepper,
		valueFont,
		labelFont,
		betFont,
		innerGap,
		sideGap,
		stackGap,
	} = REF;

	const reelBottom = reelH;
	const bonusCenterY = reelBottom - bonusH / 2;
	const bonusLeft = menu + innerGap;
	const reelLeft = bonusLeft + bonusW + sideGap;
	const spinLeft = reelLeft + reelW + sideGap;
	const spinX = spinLeft + spin / 2;
	const sideX = spinLeft + spin + innerGap + side / 2;
	const rowY = reelBottom + innerGap + labelFont + stackGap + valueFont / 2;
	const betSpread = betFont * 0.62 * 4 + stepper / 2 + innerGap * 0.7;
	// Bonus is bottom-aligned with the reel, so a short reel lets it stick up.
	const contentTop = Math.min(0, bonusCenterY - bonusH / 2);
	const boxW = sideX + side / 2;
	const boxH = rowY + valueFont / 2 - contentTop;

	return {
		boxW,
		boxH,
		contentTop,
		reelTop: 0,
		reelLeft,
		reelW,
		reelH,
		menuX: menu / 2,
		menuY: bonusCenterY,
		bonusLeft,
		bonusCenterY,
		balanceX: bonusLeft + bonusW / 2,
		rowY,
		winX: reelLeft + reelW / 2,
		spinX,
		spinY: bonusCenterY,
		sideX,
		sideOffset: side / 2 + 6,
		decreaseX: spinX - betSpread,
		increaseX: spinX + betSpread,
	};
};

/** Desktop HUD locked to the reel. Button sizes stay at their rendered size. */
export const desktopHudLayout = (canvasW: number, canvasH: number): DesktopHudLayout => {
	const width = Math.max(canvasW, 1);
	const height = Math.max(canvasH, 1);
	const topReserve = 64;
	const margin = 12;
	const natural = groupAt(REF.reelH);
	const availW = Math.max(0, width - margin * 2);
	const availH = Math.max(0, height - topReserve - margin);
	const chromeW = natural.boxW - natural.reelW;
	const chromeH = natural.boxH - natural.reelH;
	const reelH = Math.max(
		1,
		Math.min(
			REF.reelH,
			availH - chromeH,
			(availW - chromeW) * (reelFrameSize.height / reelFrameSize.width),
		),
	);
	const g = groupAt(reelH);
	const offsetX = (width - g.boxW) / 2;
	const offsetY = topReserve + Math.max(0, (height - topReserve - margin - g.boxH) / 2) - g.contentTop;
	const reelCenterX = offsetX + g.reelLeft + g.reelW / 2;
	const reelCenterY = offsetY + g.reelTop + g.reelH / 2;

	return {
		gap: REF.sideGap,
		bonusLeft: offsetX + g.bonusLeft,
		bonusTop: offsetY + g.bonusCenterY - REF.bonusH / 2,
		bonusW: REF.bonusW,
		bonusH: REF.bonusH,
		bonusCenterX: offsetX + g.balanceX,
		bonusCenterY: offsetY + g.bonusCenterY,
		menuX: offsetX + g.menuX,
		menuY: offsetY + g.menuY,
		menuSize: REF.menu,
		balanceX: offsetX + g.balanceX,
		balanceY: offsetY + g.rowY,
		winX: offsetX + g.winX,
		winY: offsetY + g.rowY,
		labelFont: REF.labelFont,
		valueFont: REF.valueFont,
		spinX: offsetX + g.spinX,
		spinY: offsetY + g.spinY,
		spinSize: REF.spin,
		sideX: offsetX + g.sideX,
		sideOffset: g.sideOffset,
		sideSize: REF.side,
		betX: offsetX + g.spinX,
		betY: offsetY + g.rowY - (REF.valueFont / 2 + REF.stackGap + REF.labelFont / 2) / 2,
		decreaseX: offsetX + g.decreaseX,
		increaseX: offsetX + g.increaseX,
		stepperSize: REF.stepper,
		betFont: REF.betFont,
		reel: {
			centerX: reelCenterX,
			centerY: reelCenterY,
			scale: g.reelH / reelFrameSize.height,
			width: g.reelW,
			height: g.reelH,
		},
	};
};
