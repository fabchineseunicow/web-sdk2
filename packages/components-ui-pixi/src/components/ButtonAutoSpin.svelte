<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi'; // Use base Button
    import { stateBet, stateBetDerived, stateModal, stateConfigDerived } from 'state-shared';
    import * as PIXI from 'pixi.js';

    import { getContext } from '../context';
    import { UI_BASE_SIZE } from '../constants';
    import ButtonBetAutoSpinsCounter from './ButtonBetAutoSpinsCounter.svelte';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
    };

    const { displaySize, ...buttonProps }: Props = $props();
    const context = getContext();
    const sizes = $derived(displaySize ?? { width: UI_BASE_SIZE, height: UI_BASE_SIZE });

    // The path to your PNG
    const IMAGE_PATH = 'assets/spines/slotpill/autospin.webp';

    const disabled = $derived.by(() => {
       if (stateConfigDerived.isAutoplayDisabled()) return true;
       if (stateBet.isSpaceHold) return true;
       if (!context.stateXstateDerived.isIdle() && !stateBetDerived.hasAutoBetCounter()) return true;
       if (!stateBetDerived.isBetCostAvailable()) return true;
       return false;
    });

    // Unified press logic
    const onpress = () => {
       if (stateConfigDerived.isAutoplayDisabled()) return;
       context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
       stateBetDerived.hasAutoBetCounter()
          ? (stateBet.autoSpinsCounter = 0)
          : (stateModal.modal = { name: 'autoSpin' });
    };

    let texture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        PIXI.Assets.load(IMAGE_PATH).then((tex) => {
            texture = tex;
        });
    });
</script>

{#if !stateConfigDerived.isAutoplayDisabled()}
<Button {...buttonProps} {sizes} {onpress} {disabled}>
    {#snippet children({ center })}
        <Container
            {...center}
            eventMode="static"
            cursor="pointer"
            hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
        >
            {#if texture}
                <Graphics
                    draw={(g) => {
                        g.clear();
                        g.texture(texture, 0xffffff, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);
                    }}
                />
            {/if}

            <Container>
                <ButtonBetAutoSpinsCounter />
            </Container>
        </Container>
    {/snippet}
</Button>
{/if}