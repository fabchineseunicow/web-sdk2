<script lang="ts">
	import { SpriteSheet } from 'pixi-svelte';

	import { stateGame } from '../game/stateGame.svelte';
	import { getSymbolX } from '../game/utils';

	// 333×278 is the cell baked from the 464×388 source so the opening matches a symbol
	// at the largest desktop reel and a 2x device pixel ratio.
	const pxPerWorld = (900 / (835 * (530 / 521))) * 2;
	const HALO_W = 333 / pxPerWorld;
	const HALO_H = 278 / pxPerWorld;
	const SPEED = 1000 / (59 * 60);
</script>

{#key stateGame.winHaloToken}
	{#each stateGame.winHalos as halo (`${halo.reel}:${halo.row}`)}
		{@const symbol = stateGame.board[halo.reel]?.reelState.symbols[halo.row]}
		{#if symbol}
			<SpriteSheet
				key="winHalo"
				anchor={0.5}
				x={getSymbolX(halo.reel)}
				y={symbol.symbolY()}
				width={HALO_W}
				height={HALO_H}
				animationSpeed={SPEED}
				loop={true}
				play={true}
				eventMode="none"
			/>
		{/if}
	{/each}
{/key}
