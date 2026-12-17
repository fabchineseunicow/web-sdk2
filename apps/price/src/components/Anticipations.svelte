<script lang="ts">
	import { OnPressFullScreen } from 'components-layout';
	import { OnHotkey } from 'components-shared';

	import { getContext } from '../game/context';
	import Anticipation from './Anticipation.svelte';

	const context = getContext();
	const hasAnticipation = $derived(
		context.stateGame.board.some((reel) => reel.reelState.anticipating),
	);

	const skipBait = () => {
		context.stateGameDerived.skipBaitToNextReel();
	};
</script>

{#if hasAnticipation}
	<OnPressFullScreen onpress={skipBait} />
	<OnHotkey hotkey="Space" onpress={skipBait} />
{/if}

{#each context.stateGame.board as reel}
	{#if reel.reelState.anticipating}
		<Anticipation {reel} oncomplete={() => (reel.reelState.anticipating = false)} />
	{/if}
{/each}
