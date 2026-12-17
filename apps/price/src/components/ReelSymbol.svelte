<script lang="ts">
    import Symbol from './Symbol.svelte';
    import SymbolWrap from './SymbolWrap.svelte';
    import { BOARD_SIZES } from '../game/constants';
    import { getSymbolInfo, getSymbolX } from '../game/utils';
    import { stateGame, type ReelSymbol } from '../game/stateGame.svelte';

    const IDLE_NAMES = ['H1', 'H2', 'H3', 'H4'];

    type Props = {
       reelIndex: number;
       reelSymbol: ReelSymbol;
       hideMulti?: boolean;
    };

    const props: Props = $props();
    const coveredByExpandingWild = $derived(
       stateGame.expandingWilds.some((expandingWild) => expandingWild.wild.reel === props.reelIndex),
    );
    const symbolInfo = $derived(
       getSymbolInfo({ rawSymbol: props.reelSymbol.rawSymbol, state: props.reelSymbol.symbolState }),
    );
    const symbolName = $derived(props.reelSymbol.rawSymbol.name);
    const symbolY = $derived(props.reelSymbol.symbolY());
    const onScreen = $derived(symbolY > 0 && symbolY < BOARD_SIZES.height);
    const holding = $derived(
       props.reelSymbol.symbolState === 'static' || props.reelSymbol.symbolState === 'postWinStatic',
    );
    const idling = $derived(
       onScreen &&
          holding &&
          IDLE_NAMES.includes(symbolName) &&
          stateGame.symbolIdle?.name === symbolName,
    );
    const sheetPlaying = $derived(
       symbolInfo.type === 'spriteSheet' && (symbolInfo.play || idling),
    );
</script>

{#if !coveredByExpandingWild}
<SymbolWrap
    x={getSymbolX(props.reelIndex)}
    y={symbolY}
    animating={(symbolInfo.type === 'spine' || sheetPlaying) &&
       (idling || props.reelSymbol.symbolState === 'land' || props.reelSymbol.symbolState === 'win')}
>
    <Symbol
       hideMulti={props.hideMulti}
       state={props.reelSymbol.symbolState}
       rawSymbol={props.reelSymbol.rawSymbol}
       preview={idling}
       previewToken={stateGame.symbolIdle?.token}
       oncomplete={() => {
          if (props.reelSymbol.symbolState === 'win') props.reelSymbol.oncomplete();
          if (props.reelSymbol.symbolState === 'land') props.reelSymbol.symbolState = 'static';
       }}
    />
</SymbolWrap>
{/if}
