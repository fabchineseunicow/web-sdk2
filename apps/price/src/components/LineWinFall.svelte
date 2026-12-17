<script lang="ts">
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicIn } from 'svelte/easing';
	import { Text } from 'pixi-svelte';

	type Props = {
		x: number;
		y: number;
		toX: number;
		toY: number;
		text: string;
		fill: number;
		duration: number;
		hold?: boolean;
		onarrive?: () => void;
	};

	const props: Props = $props();
	const progress = new Tween(0);

	// Accelerate from the line into the win readout. t is 1 on arrival.
	const point = $derived.by(() => {
		const t = progress.current;
		return {
			x: (props.toX - props.x) * t,
			y: (props.toY - props.y) * t,
		};
	});

	onMount(() => {
		if (props.hold) return;
		let alive = true;
		progress.set(1, { duration: props.duration, easing: cubicIn }).then(() => {
			if (alive) props.onarrive?.();
		});
		return () => {
			alive = false;
		};
	});
</script>

<Text
	x={props.x + point.x}
	y={props.y + point.y}
	anchor={0.5}
	text={props.text}
	style={{
		fontFamily: 'proxima-nova',
		fontWeight: '800',
		fontSize: 52.8,
		fill: props.fill,
		align: 'center',
		stroke: { color: 0x1a1204, width: 4 },
	}}
/>
