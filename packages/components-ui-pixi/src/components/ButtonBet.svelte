<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi';
    import { OnHotkey } from 'components-shared';
    import { stateBetDerived, stateConfigDerived } from 'state-shared';
    import * as PIXI from 'pixi.js';

    import ButtonBetProvider from './ButtonBetProvider.svelte';
    import { UI_BASE_SIZE } from '../constants';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
    };

    const { displaySize, ...buttonProps }: Props = $props();

    // Drawn at the final on-screen size. No extra container scale.
    const sizes = $derived(displaySize ?? { width: UI_BASE_SIZE, height: UI_BASE_SIZE });

    const SPIN_PATH = 'assets/spines/slotpill/spin_static.webp';
    const STOP_PATH = 'assets/spines/slotpill/stop_face.webp';
    let spinTexture = $state<PIXI.Texture | null>(null);
    let stopTexture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        PIXI.Assets.load(SPIN_PATH).then((tex) => {
            spinTexture = tex;
        });
        PIXI.Assets.load(STOP_PATH).then((tex) => {
            stopTexture = tex;
        }).catch(() => {});
    });

    /**
     * Intercept logic:
     * If the cost is affordable, run the provider's onpress (starts the game).
     * If not affordable, trigger your new 'insufficientBalance' modal.
     */
    const handlePress = (providerOnPress: () => void) => {
        providerOnPress();
    };
</script>

<ButtonBetProvider>
    {#snippet children({ key, onpress })}
       <OnHotkey
          hotkey="Space"
          disabled={stateConfigDerived.isSpacebarDisabled()}
          onpress={() => handlePress(onpress)}
       />

       <Button 
          {...buttonProps} 
          {sizes} 
          disabled={false} 
          onpress={() => handlePress(onpress)}
       >
          {#snippet children({ center })}
             {@const stopping = key === 'stop_default' || key === 'stop_disabled'}
             {@const face = (stopping && stopTexture) || spinTexture}
             <Container
                {...center}
                eventMode="static"
                cursor="pointer"
                hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
             >
                {#if face}
                    <Graphics
                       eventMode="none"
                       draw={(g) => {
                          g.clear();
                          const tint = stopping || stateBetDerived.isBetCostAvailable() ? 0xffffff : 0xaaaaaa;
                          g.texture(face, tint, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);
                       }}
                    />
                {/if}
             </Container>
          {/snippet}
       </Button>
    {/snippet}
</ButtonBetProvider>