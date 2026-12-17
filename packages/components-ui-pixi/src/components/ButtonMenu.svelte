<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi';
    import { stateUi } from 'state-shared';
    import * as PIXI from 'pixi.js';

    import { getContext } from '../context';
    import { UI_BASE_SIZE } from '../constants';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
    };

    const { displaySize, ...buttonProps }: Props = $props();
    const context = getContext();
    const sizes = $derived(displaySize ?? { width: UI_BASE_SIZE, height: UI_BASE_SIZE });

    const IMAGE_PATH = 'assets/spines/slotpill/menu.webp';

    const onpress = (event?: { stopPropagation?: () => void }) => {
        event?.stopPropagation?.();
        stateUi.menuOpen = !stateUi.menuOpen;
        context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
    };

    let texture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        PIXI.Assets.load(IMAGE_PATH).then((tex) => {
            texture = tex;
        }).catch(err => console.error("Menu PNG load failed:", err));
    });
</script>

<Button {...buttonProps} {sizes} onpress={() => {}}>
    {#snippet children({ center })}
        <Container
            {...center}
            eventMode="static"
            cursor="pointer"
            hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
            onpointerup={onpress}
        >
            {#if texture}
                <Graphics
                    eventMode="none"
                    draw={(g) => {
                        g.clear();
                        g.texture(texture, 0xffffff, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);
                    }}
                />
            {/if}
        </Container>
    {/snippet}
</Button>