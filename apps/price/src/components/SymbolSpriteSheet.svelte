<script lang="ts">
	import { SpriteSheet } from 'pixi-svelte';

	import { SYMBOL_SIZE } from '../game/constants';

	type Props = {
		x?: number;
		y?: number;
		symbolInfo: {
			assetKey: string;
			sizeRatios: { width: number; height: number };
			animationSpeed: number;
			play: boolean;
			loop: boolean;
		};
		oncomplete?: () => void;
		preview?: boolean;
		previewToken?: number;
	};

	const props: Props = $props();

	// A held sheet is the static frame. Land uses that and still has to finish.
	$effect(() => {
		if (!props.symbolInfo.play) props.oncomplete?.();
	});
</script>

{#key props.previewToken ?? 0}
	<SpriteSheet
		x={props.x}
		y={props.y}
		anchor={0.5}
		key={props.symbolInfo.assetKey}
		width={SYMBOL_SIZE * props.symbolInfo.sizeRatios.width}
		height={SYMBOL_SIZE * props.symbolInfo.sizeRatios.height}
		animationSpeed={props.symbolInfo.animationSpeed}
		loop={props.symbolInfo.loop}
		play={props.symbolInfo.play || !!props.preview}
		onComplete={props.oncomplete}
	/>
{/key}
