<script lang="ts">
	import { onDestroy } from 'svelte';
	import { AnimatedSprite, getContextApp } from 'pixi-svelte';
	import { stateBetDerived } from 'state-shared';

	import { SYMBOL_SIZE, SYMBOL_ROW_GAP, BOARD_DIMENSIONS } from '../game/constants';

	type Props = {
		loop: boolean;
		animationName: string;
		listener?: {
			complete?: () => void;
		};
	};

	const props: Props = $props();
	const context = getContextApp();

	// Native 444×896 cells. The beam occupies y=74..863; that span covers the reel.
	const FRAME_W = 444;
	const FRAME_H = 896;
	const CONTENT_TOP = 74;
	const CONTENT_BOTTOM = 863;
	const REEL_HEIGHT = SYMBOL_SIZE * BOARD_DIMENSIONS.y + SYMBOL_ROW_GAP * (BOARD_DIMENSIONS.y - 1);
	const HEIGHT = (REEL_HEIGHT * FRAME_H) / (CONTENT_BOTTOM - CONTENT_TOP);
	const WIDTH = (HEIGHT * FRAME_W) / FRAME_H;
	const LOOP_FROM = 18;
	const FRAME_MS = 74;

	const allTextures = $derived(context.stateApp.loadedAssets?.wildExpand);
	// A fresh slice every time this re-runs makes AnimatedSprite restart on frame 0,
	// so the intro never reaches its last frame and the next reel never starts.
	let textureSource: unknown = null;
	let introTextures: unknown[] = [];
	let loopTextures: unknown[] = [];
	const textures = $derived.by(() => {
		if (!Array.isArray(allTextures) || allTextures.length === 0) return [];
		if (textureSource !== allTextures) {
			textureSource = allTextures;
			introTextures = allTextures.slice(0, LOOP_FROM);
			loopTextures = allTextures.slice(LOOP_FROM);
		}
		// The intro is the first half. The multiplier and the next reel wait on that, not the idle loop.
		return props.animationName === 'wild_expand' ? introTextures : loopTextures;
	});

	onDestroy(() => {
		// Unmounting the intro (a new spin clears the column) has to unblock the next reel.
		if (props.loop) return;
		props.listener?.complete?.();
	});
	const animationSpeed = $derived((1000 / (FRAME_MS * 60)) * stateBetDerived.timeScale());
</script>

{#if textures.length > 0}
	{#key `${props.animationName}:${props.loop}`}
		<AnimatedSprite
			{textures}
			anchor={{ x: 0.5, y: CONTENT_TOP / FRAME_H }}
			y={0}
			width={WIDTH}
			height={HEIGHT}
			{animationSpeed}
			loop={props.loop}
			play={true}
			onComplete={() => props.listener?.complete?.()}
		/>
	{/key}
{/if}
