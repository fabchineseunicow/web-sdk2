const phoneShortSide = () => {
	if (typeof window === 'undefined') return Infinity;
	return Math.min(window.screen.width, window.screen.height);
};

export const isAppleTouchDevice = () => {
	if (typeof navigator === 'undefined') return false;
	const ua = navigator.userAgent || '';
	if (/iPhone|iPad|iPod/.test(ua)) return true;
	return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
};

/** Phones the size of an iPhone 12, including older Android screens. */
export const isPhoneClassDevice = () => phoneShortSide() <= 500;

/**
 * Largest texture edge to upload.
 * iPhone 12 Safari crashes past 4096, and several symbol sheets together
 * blow the tab memory budget well before that.
 * Null means keep the source size.
 */
export const textureEdgeLimit = () => {
	if (isPhoneClassDevice()) return 2048;
	if (isAppleTouchDevice()) return 4096;
	return null;
};

/** One loader sheet can be larger than the symbol sheets. Still stay under the iOS 4096 limit. */
export const loaderSheetEdgeLimit = () => {
	const edge = textureEdgeLimit();
	if (!edge) return null;
	return 4096;
};

export type FittedSheet = {
	source: CanvasImageSource;
	frameWidth: number;
	frameHeight: number;
	close: () => void;
};

/**
 * Decode a frame grid and, on a tight device, resample it once so neither edge exceeds maxEdge.
 * Frame cells stay on integer boundaries so the animation slices do not bleed.
 */
export const loadGridSheet = async (
	url: string,
	grid: { columns: number; rows: number; maxEdge: number | null },
): Promise<FittedSheet> => {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Failed to load ${url}`);
	const bitmap = await createImageBitmap(await response.blob());
	const columns = grid.columns;
	const rows = grid.rows;
	const srcFrameWidth = bitmap.width / columns;
	const srcFrameHeight = bitmap.height / rows;
	const longest = Math.max(bitmap.width, bitmap.height);

	if (!grid.maxEdge || longest <= grid.maxEdge) {
		return {
			source: bitmap,
			frameWidth: srcFrameWidth,
			frameHeight: srcFrameHeight,
			close: () => bitmap.close(),
		};
	}

	const scale = grid.maxEdge / longest;
	const frameWidth = Math.max(1, Math.floor(srcFrameWidth * scale));
	const frameHeight = Math.max(1, Math.floor(srcFrameHeight * scale));
	const canvas = document.createElement('canvas');
	canvas.width = frameWidth * columns;
	canvas.height = frameHeight * rows;
	const ctx = canvas.getContext('2d');
	if (!ctx) {
		return {
			source: bitmap,
			frameWidth: srcFrameWidth,
			frameHeight: srcFrameHeight,
			close: () => bitmap.close(),
		};
	}
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
	bitmap.close();

	return {
		source: canvas,
		frameWidth,
		frameHeight,
		close: () => {
			canvas.width = 1;
			canvas.height = 1;
		},
	};
};
