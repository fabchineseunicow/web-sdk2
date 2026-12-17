<script lang="ts">
	import { stateBet } from 'state-shared';
	import { getContext } from '../game/context';
	import { onMount } from 'svelte';

	const context = getContext();

	onMount(() => {
		const round = stateBet.betToResume || stateBet.replayRound;
		if (!round?.state?.length) return;

		stateBet.betToResume = JSON.parse(JSON.stringify(round));
		if (round.mode) stateBet.activeBetModeKey = round.mode;

		let stopped = false;
		let timer: ReturnType<typeof setTimeout>;

		const startResume = () => {
			if (stopped) return;
			if (!context.stateXstateDerived.isIdle()) {
				timer = setTimeout(startResume, 50);
				return;
			}
			context.eventEmitter.broadcast({ type: 'resumeBet' });
		};

		timer = setTimeout(startResume, 50);
		return () => {
			stopped = true;
			clearTimeout(timer);
		};
	});
</script>
