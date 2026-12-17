<script lang="ts">
    import { Container, Graphics, Sprite, SpriteSheet, Text } from 'pixi-svelte';
    import { Button, type ButtonProps } from 'components-pixi';
    import { stateModal, stateBet, stateBetDerived, stateConfigDerived } from 'state-shared';
    import * as PIXI from 'pixi.js';

    import { getContext } from '../context';
    import { UI_BASE_SIZE } from '../constants';

    type Props = Partial<Omit<ButtonProps, 'children'>> & {
        displaySize?: { width: number; height: number };
        hideActiveBadge?: boolean;
    };

    const { displaySize, hideActiveBadge = false, ...buttonProps }: Props = $props();
    const context = getContext();

    const IMAGE_PATH = 'assets/spines/slotpill/BuyBonus.webp';
    // Baked at the on-screen size times 2, then drawn at half so a retina canvas samples 1:1.
    const MASCOT_TEX = { width: 258, height: 516 };
    const FRAME_PX = { width: 412, height: 430 };
    const FRAME_HOLE = { x: 63, y: 87, width: 285, height: 276 };
    const mascotTextures = $derived.by(() => {
        const asset = context.stateApp.loadedAssets?.mascot;
        return Array.isArray(asset) && asset.length > 0 ? asset : null;
    });
    const bonusFrame = $derived.by(() => {
        const asset = context.stateApp.loadedAssets?.bonusFrame;
        return asset && !Array.isArray(asset) ? asset : null;
    });
    const frameScale = $derived.by(() => {
        if (displaySize) return displaySize.width / FRAME_PX.width;
        const canvas = context.stateLayoutDerived.canvasSizes();
        const maxW = (canvas?.width ?? 1920) * 0.34;
        const maxH = (canvas?.height ?? 1080) * 0.62;
        return Math.min(0.5, maxW / FRAME_PX.width, maxH / FRAME_PX.height);
    });
    const sizes = $derived(
        bonusFrame
            ? { width: FRAME_PX.width * frameScale, height: FRAME_PX.height * frameScale }
            : mascotTextures
              ? { width: UI_BASE_SIZE * 1.2, height: UI_BASE_SIZE * 2.4 }
              : { width: UI_BASE_SIZE * 2.2, height: UI_BASE_SIZE * 2.2 },
    );
    const hole = $derived({
        cx: (FRAME_HOLE.x + FRAME_HOLE.width / 2) * frameScale - sizes.width / 2,
        cy: (FRAME_HOLE.y + FRAME_HOLE.height / 2) * frameScale - sizes.height / 2,
        width: FRAME_HOLE.width * frameScale,
        height: FRAME_HOLE.height * frameScale,
    });
    const mascotDisplay = $derived({
        width: MASCOT_TEX.width * frameScale,
        height: MASCOT_TEX.height * frameScale,
    });

    const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');
    const modeName = $derived.by(() => {
        const key = stateBet.activeBetModeKey.toLowerCase();
        if (key === 'mystery') return 'MYSTERY';
        if (key === 'superspin') return 'EXTRA CHANCE';
        if (key === 'fuspins') return 'MAX OR NOTHING';
        return (stateBetDerived.activeBetMode()?.text.title ?? 'MODE').toUpperCase();
    });
    const nameFontSize = $derived((modeName.length > 9 ? 28 : modeName.length > 6 ? 36 : 42) * (frameScale / 0.5));
    const isDisabled = $derived(
        !context.stateXstateDerived.isIdle() || stateConfigDerived.isBuyFeatureDisabled(),
    );

    let processing = false;

    const onpress = (event?: any) => {
        if (stateConfigDerived.isBuyFeatureDisabled()) return;
        if (processing) return;
        processing = true;
        setTimeout(() => { processing = false; }, 150);

        if (event?.stopPropagation) event.stopPropagation();
        context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
        
        const wasActive = active;

        if (wasActive) {
            stateBet.activeBetModeKey = stateBetDerived.baseBetModeKey();
            stateModal.modal = null; 
        } else {
            stateModal.modal = { name: 'buyBonus' };
        }
    };

    let texture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        if (bonusFrame || mascotTextures || !context.stateApp.loaded) return;
        PIXI.Assets.load(IMAGE_PATH).then((tex) => {
            texture = tex;
        }).catch(err => console.error(err));
    });
</script>

{#if !stateConfigDerived.isBuyFeatureDisabled()}
<Button {...buttonProps} {sizes} {onpress} disabled={isDisabled}>
    {#snippet children({ center, pressed, hovered })}
        <Container
            {...center}
            eventMode="static"
            cursor={isDisabled ? 'default' : 'pointer'}
            hitArea={new PIXI.Rectangle(-sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height)}
        >
            {#if bonusFrame}
                <Sprite
                    key="bonusFrame"
                    anchor={0.5}
                    eventMode="none"
                    tint={isDisabled ? 0x888888 : 0xffffff}
                    width={sizes.width}
                    height={sizes.height}
                />
                {#if mascotTextures}
                    <SpriteSheet
                        key="mascot"
                        anchor={0.5}
                        x={hole.cx}
                        y={hole.cy}
                        eventMode="none"
                        animationSpeed={0.45}
                        loop={false}
                        play={hovered && !isDisabled}
                        tint={isDisabled ? 0x888888 : 0xffffff}
                        width={mascotDisplay.width}
                        height={mascotDisplay.height}
                    />
                {/if}
            {:else if mascotTextures}
                <SpriteSheet
                    key="mascot"
                    anchor={0.5}
                    eventMode="none"
                    animationSpeed={0.45}
                    loop={false}
                    play={hovered && !isDisabled}
                    tint={isDisabled ? 0x888888 : 0xffffff}
                    width={sizes.width}
                    height={sizes.height}
                />
            {:else if texture}
                <Graphics
                    draw={(g) => {
                        g.clear();
                        let tint = 0xffffff;
                        if (isDisabled) tint = 0x888888;

                        g.texture(texture, tint, -sizes.width / 2, -sizes.height / 2, sizes.width, sizes.height);

                        if (active && !hideActiveBadge) {
                            const pillW = sizes.width * 0.72;
                            const pillH = sizes.height * 0.34;
                            const pillY = sizes.height * 0.26;
                            const x = -pillW / 2;
                            const y = pillY - pillH / 2;
                            g.roundRect(x, y, pillW, pillH, 18);
                            g.fill({ color: 0x07070c, alpha: 0.96 });
                            g.roundRect(x, y, pillW, pillH, 18);
                            g.stroke({ width: 3, color: 0xf2d48a, alpha: 1 });
                        }
                    }}
                />
            {/if}

            {#if active && !hideActiveBadge}
                <Text
                    text={modeName}
                    anchor={0.5}
                    y={bonusFrame ? hole.cy + hole.height * 0.28 : sizes.height * 0.19}
                    style={{
                        fill: '#ffffff',
                        fontSize: nameFontSize,
                        fontWeight: '700',
                        fontFamily: 'proxima-nova',
                        align: 'center',
                        letterSpacing: modeName.length > 9 ? 0 : 1,
                    }}
                />
                <Text
                    text="ON"
                    anchor={0.5}
                    y={bonusFrame ? hole.cy + hole.height * 0.4 : sizes.height * 0.34}
                    style={{
                        fill: '#f2d48a',
                        fontSize: 22 * (frameScale / 0.5),
                        fontWeight: '700',
                        fontFamily: 'proxima-nova',
                        align: 'center',
                        letterSpacing: 3,
                    }}
                />
            {/if}
        </Container>
    {/snippet}
</Button>
{/if}