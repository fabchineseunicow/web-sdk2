// Inner blue screen of reel-frame.webp (964×835), in texture pixels.
const TEXTURE = { width: 964, height: 835 };
export const REEL_SCREEN = { x: 99, y: 161, width: 769, height: 521 };
const SCREEN = REEL_SCREEN;

// First solid row of the outer top edge above each reel. The center cap rises higher.
const REEL_FRAME_TOP_ROW = [19, 19, 1, 19, 18];

/** Frame draw size whose blue screen covers the board. Symbols stay at their own size. */
export const reelFrameForBoard = (boardWidth: number, boardHeight: number) => {
	const worldPerPx = Math.max(boardWidth / SCREEN.width, boardHeight / SCREEN.height);
	const width = TEXTURE.width * worldPerPx;
	const height = TEXTURE.height * worldPerPx;
	const screenCenterX = SCREEN.x + SCREEN.width / 2;
	const screenCenterY = SCREEN.y + SCREEN.height / 2;
	return {
		width,
		height,
		shiftX: (TEXTURE.width / 2 - screenCenterX) * worldPerPx,
		shiftY: (TEXTURE.height / 2 - screenCenterY) * worldPerPx,
	};
};

/** Board-local y where a sprite sole rests on the reel frame's top edge. */
export const reelFrameTopY = (boardWidth: number, boardHeight: number, reelIndex: number) => {
	const frame = reelFrameForBoard(boardWidth, boardHeight);
	const textureTop = frame.shiftY - frame.height / 2 + boardHeight / 2;
	const row = REEL_FRAME_TOP_ROW[reelIndex] ?? 19;
	return textureTop + ((row + 1) * frame.height) / TEXTURE.height;
};
