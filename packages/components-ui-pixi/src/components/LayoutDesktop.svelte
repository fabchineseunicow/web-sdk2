<script lang="ts">
    import { stateBet, stateBetDerived, stateModal } from 'state-shared';
    import { Container, Text } from 'pixi-svelte';
    import { desktopHudLayout } from 'utils-layout';
    import { getContext } from '../context';
    import type { LayoutUiProps } from '../types';
    import { numberToCurrencyString } from 'utils-shared/amount';

    const props: LayoutUiProps = $props();
    const context = getContext();

    const canvasW = $derived(context.stateLayoutDerived.canvasSizes()?.width ?? 1920);
    const canvasH = $derived(context.stateLayoutDerived.canvasSizes()?.height ?? 1080);
    const hud = $derived(desktopHudLayout(canvasW, canvasH));

    const displayBet = $derived(numberToCurrencyString(stateBetDerived.betCost() || 0));
    const betFontSize = $derived(
        hud.betFont * (displayBet.length <= 8 ? 1 : Math.max(0.6, 8 / displayBet.length)),
    );
    const betTextStyle = $derived({
        fill: '#ffffff',
        fontSize: betFontSize,
        fontWeight: 'bold' as const,
        fontFamily: 'Tahoma, Verdana, sans-serif',
    });
    const featureLabel = $derived.by(() => {
        const betMode = stateBetDerived.activeBetMode();
        if (betMode?.type !== 'activate') return '';
        const key = stateBet.activeBetModeKey.toLowerCase();
        if (key === 'mystery') return 'MYSTERY';
        if (key === 'superspin') return 'EXTRA CHANCE';
        if (key === 'fuspins') return 'MAX OR NOTHING';
        return (betMode.text.title ?? '').toUpperCase();
    });
    const featureFontSize = 22;
</script>

<Container x={24} y={24} scale={0.7 * (hud.bonusH / 215)}>{@render props.gameName()}</Container>
<Container x={canvasW - 24} y={24} pivot={{ x: 200, y: 0 }} scale={0.7 * (hud.bonusH / 215)}>{@render props.logo()}</Container>

<Container x={hud.bonusLeft} y={hud.bonusCenterY}>
    {@render props.buttonBuyBonus({
        anchor: { x: 0, y: 0.5 },
        displaySize: { width: hud.bonusW, height: hud.bonusH },
        hideActiveBadge: true,
    })}
</Container>

<Container x={hud.menuX} y={hud.menuY}>
    {@render props.buttonMenu({ anchor: 0.5, displaySize: { width: hud.menuSize, height: hud.menuSize } })}
</Container>

<Container x={hud.balanceX} y={hud.balanceY}>
    {@render props.amountBalance({
        stacked: true,
        labelFontSize: hud.labelFont,
        valueFontSize: hud.valueFont,
    })}
</Container>
<Container x={hud.winX} y={hud.winY}>
    {@render props.amountWin?.({
        stacked: true,
        labelFontSize: hud.labelFont,
        valueFontSize: hud.valueFont,
    })}
</Container>

{#if featureLabel}
    <Text
        text={featureLabel}
        x={hud.betX}
        y={hud.betY - hud.stepperSize / 2 - 8 - featureFontSize / 2}
        anchor={0.5}
        style={{
            fill: '#ffffff',
            fontSize: featureFontSize,
            fontWeight: '700',
            fontFamily: 'proxima-nova',
            align: 'center',
        }}
    />
{/if}

<Container x={hud.decreaseX} y={hud.betY}>
    {@render props.buttonDecrease({
        anchor: 0.5,
        displaySize: { width: hud.stepperSize, height: hud.stepperSize },
    })}
</Container>
<Container
    x={hud.betX}
    y={hud.betY}
    eventMode="static"
    cursor="pointer"
    onpointerup={() => { stateModal.modal = { name: 'betAmountMenu' }; }}
>
    <Text text={displayBet} style={betTextStyle} anchor={0.5} />
</Container>
<Container x={hud.increaseX} y={hud.betY}>
    {@render props.buttonIncrease({
        anchor: 0.5,
        displaySize: { width: hud.stepperSize, height: hud.stepperSize },
    })}
</Container>

<Container x={hud.spinX} y={hud.spinY}>
    {@render props.buttonBet({
        anchor: 0.5,
        displaySize: { width: hud.spinSize, height: hud.spinSize },
    })}
</Container>
<Container x={hud.sideX} y={hud.spinY}>
    <Container y={-hud.sideOffset}>
        {@render props.buttonAutoSpin({
            anchor: 0.5,
            displaySize: { width: hud.sideSize, height: hud.sideSize },
        })}
    </Container>
    <Container y={hud.sideOffset}>
        {@render props.buttonTurbo({
            anchor: 0.5,
            displaySize: { width: hud.sideSize, height: hud.sideSize },
        })}
    </Container>
</Container>
