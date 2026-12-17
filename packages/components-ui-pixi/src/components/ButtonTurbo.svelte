<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi';
    import { stateBet, stateBetDerived, stateConfigDerived } from 'state-shared';
    import * as PIXI from 'pixi.js';

    import { getContext } from '../context';
    import { UI_BASE_SIZE } from '../constants';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
    };

    const { displaySize, ...buttonProps }: Props = $props();
    const context = getContext();
    const sizes = $derived(displaySize ?? { width: UI_BASE_SIZE, height: UI_BASE_SIZE });

    const OFF_PATH = 'assets/spines/slotpill/turbo_off.webp';
    const ON_PATH = 'assets/spines/slotpill/turbo_on.webp';

    const isActive = $derived(stateBet.isTurbo);
    const isDisabled = $derived(stateBet.isSpaceHold || stateConfigDerived.isTurboDisabled());

    // DIRECT TOGGLE: Overrides the game engine's attempts to force the state
    const handleToggle = (e: any) => {
        if (stateConfigDerived.isTurboDisabled()) return;
        e.stopPropagation(); // Prevents layout-level interference
        context.eventEmitter.broadcast({ type: 'soundPressGeneral' });

        // Manual persistent toggle
        stateBetDerived.updateIsTurbo(!isActive, { persistent: true });
    };

    context.eventEmitter.subscribeOnMount({
        // THIS WAS THE CULPRIT:
        // The spin button triggers this, which was forcing Turbo to 'true'.
        // We comment it out so the user's manual choice is respected.
        stopButtonClick: () => {
            // stateBetDerived.updateIsTurbo(true, { persistent: false })
        },

        // This resets the visual state when the game allows for a fresh start
        stopButtonEnable: () => {
            stateBetDerived.updateIsTurbo(false, { persistent: false });
        },
    });

    let offTexture = $state<PIXI.Texture | null>(null);
    let onTexture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        PIXI.Assets.load(OFF_PATH).then((tex) => {
            offTexture = tex;
        }).catch(() => {});
        PIXI.Assets.load(ON_PATH).then((tex) => {
            onTexture = tex;
        }).catch(() => {});
    });
</script>

{#if !stateConfigDerived.isTurboDisabled()}
<Button {...buttonProps} {sizes} onpress={() => {}} disabled={false}>
    {#snippet children({ center })}
        <Container
            {...center}
            eventMode="static"
            cursor="pointer"
            hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
            onpointerup={handleToggle}
        >
            {@const face = isActive ? onTexture : offTexture}
            {#if face}
                <Graphics
                    eventMode="none"
                    draw={(g) => {
                        g.clear();
                        const tint = isDisabled ? 0x888888 : 0xffffff;
                        g.texture(face, tint, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);
                    }}
                />
            {/if}
        </Container>
    {/snippet}
</Button>
{/if}