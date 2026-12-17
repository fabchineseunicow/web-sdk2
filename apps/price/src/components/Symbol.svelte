<script lang="ts">
    import { BitmapText } from 'pixi-svelte';

    import SymbolSpine from './SymbolSpine.svelte';
    import SymbolSprite from './SymbolSprite.svelte';
    import SymbolSpriteSheet from './SymbolSpriteSheet.svelte';
    import { getSymbolInfo } from '../game/utils';
    import { getContext } from '../game/context';
    import type { SymbolState, RawSymbol } from '../game/types';

    type Props = {
       x?: number;
       y?: number;
       state: SymbolState;
       rawSymbol: RawSymbol;
       oncomplete?: () => void;
       loop?: boolean;
       hideMulti?: boolean;
       preview?: boolean;
       previewToken?: number;
    };

    const props: Props = $props();
    const context = getContext();
    const symbolInfo = $derived(getSymbolInfo({ rawSymbol: props.rawSymbol, state: props.state }));
    const isSprite = $derived(symbolInfo.type === 'sprite');
</script>

{#if isSprite}
    <SymbolSprite {symbolInfo} x={props.x} y={props.y} oncomplete={props.oncomplete} />
{:else if symbolInfo.type === 'spriteSheet'}
    <SymbolSpriteSheet
       {symbolInfo}
       x={props.x}
       y={props.y}
       oncomplete={props.oncomplete}
       preview={props.preview}
       previewToken={props.previewToken}
    />
{:else}
    <SymbolSpine
       {symbolInfo}
       x={props.x}
       y={props.y}
       loop={props.loop}
       showWinFrame={props.state === 'win' && !['S', 'M'].includes(props.rawSymbol.name)}
       listener={{
          complete: props.oncomplete,
          event: (_, event) => {
             if (event.data?.name === 'wildExplode') {
                context.eventEmitter?.broadcast({ type: 'soundOnce', name: 'sfx_wild_explode' });
             }
          },
       }}
    />
{/if}

{#if props.rawSymbol.multiplier && !props.hideMulti}
    <BitmapText
       anchor={0.5}
       x={props.x}
       y={props.y}
       text={`${props.rawSymbol.multiplier}X`}
       style={{
          fontFamily: 'gold',
          fontSize: 50,
       }}
    />
{/if}