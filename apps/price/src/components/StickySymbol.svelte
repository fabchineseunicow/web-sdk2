<script lang="ts">
    import type { StickySymbol } from '../game/stateGame.svelte';

    type Props = {
       stickySymbol: StickySymbol;
    };

    const props: Props = $props();

    // Kill the mode by immediately finishing every event sent to this symbol
    $effect(() => {
        if (props.stickySymbol) {
            console.log("!!! GAME MODE BYPASS: Force-killing sticky symbol logic");

            // Immediately signal completion so the RGS moves to the next state
            props.stickySymbol.oncomplete?.();

            // If the engine keeps trying to open it, keep killing it
            const interval = setInterval(() => {
                if (props.stickySymbol.state !== 'idle') {
                    props.stickySymbol.oncomplete?.();
                }
            }, 10);

            return () => clearInterval(interval);
        }
    });
</script>