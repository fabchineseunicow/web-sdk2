<script lang="ts" module>
	export type EmitterEventBoardFrame =
		| { type: 'boardFrameGlowShow' }
		| { type: 'boardFrameGlowHide' };
</script>

<script lang="ts">
	import { Sprite, SpineProvider, SpineTrack } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { reelFrameForBoard } from '../game/reelFrame';

	const context = getContext();
	const SPINE_SCALE = { width: 0.62, height: 0.62 };
	const POSITION_ADJUSTMENT = 1.01;
	const board = $derived(context.stateGameDerived.boardLayout());
	const frame = $derived(reelFrameForBoard(board.width, board.height));

	type AnimationName = 'reelhouse_glow_start' | 'reelhouse_glow_idle' | 'reelhouse_glow_exit';

	let animationName = $state<AnimationName | undefined>(undefined);
	let loop = $state(false);

	context.eventEmitter.subscribeOnMount({
		boardFrameGlowShow: () => {
			animationName = 'reelhouse_glow_start';
			loop = false;
		},
		boardFrameGlowHide: () => {
			if (animationName) animationName = 'reelhouse_glow_exit';
		},
	});
</script>

{#if animationName}
	<SpineProvider
		zIndex={-1}
		key="reelhouse"
		x={board.x * POSITION_ADJUSTMENT}
		y={board.y * POSITION_ADJUSTMENT}
		width={board.width * SPINE_SCALE.width}
		height={board.height * SPINE_SCALE.height}
	>
		<SpineTrack
			trackIndex={0}
			{animationName}
			{loop}
			listener={{
				complete: (entry) => {
					if (entry.animation) {
						if (entry.animation.name === 'reelhouse_glow_start') {
							animationName = 'reelhouse_glow_idle';
							loop = true;
						}

						if (entry.animation.name === 'reelhouse_glow_exit') {
							animationName = undefined;
							loop = false;
						}
					}
				},
			}}
		/>
	</SpineProvider>
{/if}

<Sprite
	key="reelFrame"
	anchor={0.5}
	x={board.x + frame.shiftX}
	y={board.y + frame.shiftY}
	width={frame.width}
	height={frame.height}
/>
