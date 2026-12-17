<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi';
    import { stateBet, stateBetDerived, stateConfig } from 'state-shared';
    import * as PIXI from 'pixi.js';
    import { getContext } from '../context';
    import { UI_BASE_SIZE } from '../constants';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
    };

    const { displaySize, ...buttonProps }: Props = $props();
    const context = getContext();

    const sizes = $derived(displaySize ?? { width: UI_BASE_SIZE * 1.3, height: UI_BASE_SIZE * 1.3 });
    const IMAGE_PATH = 'assets/spines/slotpill/betincrease.webp';

    const options = $derived([...stateConfig.betAmountOptions].sort((a, b) => a - b));
    const biggest = $derived(options[options.length - 1]);
    
    const disabled = $derived(
        !context.stateXstateDerived.isIdle() || stateBet.betAmount >= (biggest - 0.0001)
    );

    // This is the ONLY place the logic lives now
    const handlePress = () => {
        if (disabled) return;
        const next = options.find((opt) => opt > (stateBet.betAmount + 0.0001));
        if (next !== undefined) {
            context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
            stateBetDerived.setBetAmount(next);
        }
    };

    let texture = $state<PIXI.Texture | null>(null);
    $effect(() => {
        PIXI.Assets.load(IMAGE_PATH).then((tex) => texture = tex);
    });
</script>

<Button {...buttonProps} {sizes} onpress={() => {}} {disabled}>
    {#snippet children({ center, pressed })}
        <Container 
            {...center} 
            eventMode="static" 
            cursor={disabled ? 'default' : 'pointer'}
            hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
            onpointerup={(e) => {
                e.stopPropagation(); // Kill the bubble so Button doesn't see it
                handlePress();
            }}
        >
            {#if texture}
                <Graphics
                    draw={(g) => {
                        g.clear();
                        const color = disabled ? 0x888888 : (pressed ? 0xcccccc : 0xffffff);
                        g.texture(texture, color, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);
                    }}
                />
            {/if}
        </Container>
    {/snippet} 
</Button>