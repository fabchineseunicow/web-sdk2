import * as PIXI from 'pixi.js';
import * as SPINE_PIXI from '@esotericsoftware/spine-pixi-v8';
import type { RawType, RawAsset, RawSpine, RawSprites, SpineSrc, RawAudio } from './types';

const PROCESS_METHOD_MAP = {
	spine: ({ key, rawAsset, src }: { key: string; rawAsset: RawSpine; src: SpineSrc }) => {
		const atlasAsset = rawAsset[src.atlas] as SPINE_PIXI.TextureAtlas;
		const skeletonAsset = rawAsset[src.skeleton] as Uint8Array;
		const attachmentLoader = new SPINE_PIXI.AtlasAttachmentLoader(atlasAsset);
		const parser =
			skeletonAsset instanceof Uint8Array
				? new SPINE_PIXI.SkeletonBinary(attachmentLoader)
				: new SPINE_PIXI.SkeletonJson(attachmentLoader);
		const scale = src?.scale ?? 1;
		parser.scale = scale;
		const skeletonData = parser.readSkeletonData(skeletonAsset);

		return { [key]: skeletonData };
	},
	sprite: ({ key, rawAsset }: { key: string; rawAsset: RawSprites }) => ({ [key]: rawAsset }),
	sprites: ({ rawAsset }: { rawAsset: RawSprites }) => rawAsset.textures,
	spriteSheet: ({ key, rawAsset }: { key: string; rawAsset: RawSprites }) => ({
		[key]: Object.values(rawAsset.textures),
	}),
	audio: ({ key, rawAsset }: { key: string; rawAsset: RawAudio }) => {
		return { [key]: rawAsset };
	},
} as const;

export const getProcessed = ({
	key,
	type,
	rawAsset,
	src,
}: {
	key: string;
	type: RawType;
	rawAsset: RawAsset;
	src: string | SpineSrc;
}) => {
	if (type === 'font') return; // No need to process raw font data and add it to the loaded assets.
	const processMethod = PROCESS_METHOD_MAP[type];
	if (!processMethod)
		throw Error('No asset process method found, please check the type of the asset.');
	// @ts-expect-error
	return processMethod({ key, rawAsset, src });
};

type FrameRect = { x: number; y: number; w: number; h: number };

const scaleRect = (rect: FrameRect, scale: number, maxW: number, maxH: number): FrameRect => {
	const x = Math.round(rect.x * scale);
	const y = Math.round(rect.y * scale);
	const right = Math.min(maxW, Math.round((rect.x + rect.w) * scale));
	const bottom = Math.min(maxH, Math.round((rect.y + rect.h) * scale));
	return { x, y, w: Math.max(1, right - x), h: Math.max(1, bottom - y) };
};

const scaleSpritesheetData = (
	data: { frames: Record<string, Record<string, unknown>>; meta: Record<string, unknown>; animations?: unknown },
	scale: number,
	width: number,
	height: number,
) => {
	const frames: Record<string, Record<string, unknown>> = {};
	for (const [name, frame] of Object.entries(data.frames)) {
		const next = { ...frame };
		const rect = frame.frame as FrameRect | undefined;
		if (rect) next.frame = scaleRect(rect, scale, width, height);
		const source = frame.spriteSourceSize as FrameRect | undefined;
		if (source) {
			next.spriteSourceSize = {
				x: Math.round(source.x * scale),
				y: Math.round(source.y * scale),
				w: Math.max(1, Math.round((source.w ?? rect?.w ?? 1) * scale)),
				h: Math.max(1, Math.round((source.h ?? rect?.h ?? 1) * scale)),
			};
		}
		const sourceSize = frame.sourceSize as { w: number; h: number } | undefined;
		if (sourceSize) {
			next.sourceSize = {
				w: Math.max(1, Math.round(sourceSize.w * scale)),
				h: Math.max(1, Math.round(sourceSize.h * scale)),
			};
		}
		frames[name] = next;
	}

	const meta = { ...data.meta };
	const size = meta.size as { w: number; h: number } | undefined;
	if (size) meta.size = { w: width, h: height };

	return { ...data, frames, meta };
};

const fittedImage = async (url: string, maxEdge: number) => {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`Failed to load ${url}`);
	const bitmap = await createImageBitmap(await response.blob());
	const longest = Math.max(bitmap.width, bitmap.height);
	if (longest <= maxEdge) return { source: bitmap as CanvasImageSource, width: bitmap.width, height: bitmap.height, scale: 1 };

	const scale = maxEdge / longest;
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext('2d');
	if (!ctx) return { source: bitmap as CanvasImageSource, width: bitmap.width, height: bitmap.height, scale: 1 };
	ctx.imageSmoothingEnabled = true;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	return { source: canvas as CanvasImageSource, width, height, scale };
};

const loadFittedSpritesheet = async (jsonUrl: string, maxEdge: number) => {
	const response = await fetch(jsonUrl);
	if (!response.ok) throw new Error(`Failed to load ${jsonUrl}`);
	const data = await response.json();
	if (!data?.frames || !data?.meta?.image) return PIXI.Assets.load(jsonUrl);

	const imageUrl = new URL(data.meta.image, jsonUrl).href;
	const image = await fittedImage(imageUrl, maxEdge);
	const sheetData = image.scale === 1 ? data : scaleSpritesheetData(data, image.scale, image.width, image.height);
	const texture = PIXI.Texture.from(image.source);
	const sheet = new PIXI.Spritesheet(texture, sheetData);
	await sheet.parse();
	return sheet;
};

const loadFittedTexture = async (url: string, maxEdge: number) => {
	const image = await fittedImage(url, maxEdge);
	return PIXI.Texture.from(image.source);
};

export const loadRawAsset = async ({
	type,
	src,
	maxEdge,
}: {
	type: RawType;
	src: string | SpineSrc;
	maxEdge: number | null;
}) => {
	if (maxEdge && typeof src === 'string' && (type === 'spriteSheet' || type === 'sprites')) {
		return loadFittedSpritesheet(src, maxEdge);
	}
	if (maxEdge && typeof src === 'string' && type === 'sprite') {
		return loadFittedTexture(src, maxEdge);
	}

	const loadSrc = type === 'spine' ? Object.values(src).filter((item) => typeof item === 'string') : src;
	return PIXI.Assets.load<RawAsset>(loadSrc);
};
