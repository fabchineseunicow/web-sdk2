<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { type Snippet } from 'svelte';

	import { createInterruptible } from 'utils-shared/interruptible';

	type Props = {
		amount: number;
		duration: number;
		oncomplete: () => void;
		children: Snippet<
			[
				{
					countUpAmount: number;
					startCountUp: () => Promise<void>;
					finishCountUp: () => void;
					seekCountUp: (value: number) => void;
					countUpCompleted: boolean;
				},
			]
		>;
	};

	const props: Props = $props();
	const countUpAmount = new Tween(0);
	const interruptible = createInterruptible();

	let countUpCompleted = $state(false);
	let seekTo: number | null = null;
	let finishRequested = false;

	const finishCountUp = () => {
		finishRequested = true;
		seekTo = null;
		interruptible.interrupt();
	};

	const seekCountUp = (value: number) => {
		finishRequested = false;
		seekTo = value;
		interruptible.interrupt();
	};

	const startCountUp = async () => {
		let cursor = 0;
		while (cursor < props.amount) {
			if (!finishRequested && seekTo !== null) {
				const next = Math.min(props.amount, Math.max(cursor, seekTo));
				seekTo = null;
				if (next > cursor) {
					await countUpAmount.set(next, { duration: 0 });
					cursor = next;
					continue;
				}
			}
			if (finishRequested) break;
			const span = props.amount - cursor;
			const duration = props.amount > 0 ? (props.duration * span) / props.amount : 0;
			const result = await interruptible.add(() => countUpAmount.set(props.amount, { duration }));
			if (result.interrupted && !finishRequested && seekTo !== null) continue;
			break;
		}
		finishRequested = false;
		seekTo = null;
		await countUpAmount.set(props.amount, { duration: 0 });
		countUpCompleted = true;
		props.oncomplete();
		interruptible.clear();
	};
</script>

{@render props.children({
	countUpAmount: countUpAmount.current,
	startCountUp,
	finishCountUp,
	seekCountUp,
	countUpCompleted,
})}
