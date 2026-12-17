<script lang="ts">
    import ReelSymbol from './ReelSymbol.svelte';
    import { getContext } from '../game/context';

    const { hideMulti = false } = $props();
    const context = getContext();
</script>

{#each context.stateGame.board as reel, reelIndex (reelIndex)}
    {#each reel.reelState.symbols as reelSymbol}
       <ReelSymbol {hideMulti} {reelIndex} {reelSymbol} />
    {/each}
{/each}