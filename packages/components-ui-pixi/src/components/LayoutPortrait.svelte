<script lang="ts">
import { Tween } from 'svelte/motion';
import { cubicInOut } from 'svelte/easing';
import { stateUi } from 'state-shared';
import { BLACK } from 'constants-shared/colors'; // Used for the drop shadow
import { FadeContainer } from 'components-pixi';
import { MainContainer } from 'components-layout';
import { Container, Rectangle } from 'pixi-svelte';
import { waitForResolve } from 'utils-shared/wait';
import LabelFreeSpinCounter from './LabelFreeSpinCounter.svelte';
import ButtonDrawer from './ButtonDrawer.svelte';
import type { LayoutUiProps } from '../types';
import { getContext } from '../context';

const props: LayoutUiProps = $props();
const context = getContext();

const layoutType = $derived(context.stateLayoutDerived.layoutType());
const mainLayout = $derived(context.stateLayoutDerived.mainLayoutStandard());

// Dynamic Y for Win Amount to avoid reels on squat screens
const winY = $derived(() => {
    if (layoutType === 'portrait') return mainLayout.height * 0.12; 
    if (layoutType === 'tablet') return mainLayout.height * 0.20;   
    return mainLayout.height * 0.22;                               
});

const DRAWER_Y = {
    unfold: 0,
    fold: 550,
};
const drawerTween = new Tween(stateUi.drawerFold ? DRAWER_Y.fold : DRAWER_Y.unfold, {
    easing: cubicInOut,
});

const DRAWER_BUTTON_Y = {
    unfold: 0,
    fold: 50,
};
const drawerButtonTween = new Tween(
    stateUi.drawerFold ? DRAWER_BUTTON_Y.fold : DRAWER_BUTTON_Y.unfold,
    { easing: cubicInOut }
);

let drawerButtonFadeComplete = $state(() => {});

context.eventEmitter.subscribeOnMount({
    drawerButtonShow: async () => {
        if (!stateUi.drawerButtonShow) {
            stateUi.drawerButtonShow = true;
            await waitForResolve((resolve) => (drawerButtonFadeComplete = resolve));
        }
    },
    drawerButtonHide: async () => {
        if (stateUi.drawerButtonShow) {
            stateUi.drawerButtonShow = false;
            await waitForResolve((resolve) => (drawerButtonFadeComplete = resolve));
        }
    },
    drawerUnfold: async () => {
        if (stateUi.drawerFold) {
            drawerButtonTween.set(DRAWER_BUTTON_Y.unfold);
            await drawerTween.set(DRAWER_Y.unfold);
        }
    },
    drawerFold: async () => {
        if (!stateUi.drawerFold) {
            drawerButtonTween.set(DRAWER_BUTTON_Y.fold);
            await drawerTween.set(DRAWER_Y.fold);
        }
    },
});
</script>

<Container 
    x={60} 
    y={100} 
    scale={layoutType === 'portrait' ? 1.2 : 1.5}
>
    {@render props.amountBalance({ 
        stacked: true, 
        styleOverrides: {
            dropShadow: true,
            dropShadowColor: BLACK,
            dropShadowBlur: 4,
            dropShadowDistance: 2,
            dropShadowAlpha: 0.8
        }
    })}
</Container>

<Container x={20}>
    {@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
    {@render props.logo()}
</Container>

{#if stateUi.menuOpen}
    <Rectangle
        eventMode="static"
        cursor="pointer"
        alpha={0.5}
        anchor={0.5}
        backgroundColor={BLACK}
        width={context.stateLayoutDerived.canvasSizes().width}
        height={context.stateLayoutDerived.canvasSizes().height}
        x={context.stateLayoutDerived.canvasSizes().width * 0.5}
        y={context.stateLayoutDerived.canvasSizes().height * 0.5}
        onpointerup={() => (stateUi.menuOpen = false)}
    />
{/if}

<Container x={24 + context.stateLayoutDerived.canvasSizes().width * 0.15} y={context.stateLayoutDerived.canvasSizes().height * 0.62}>
    {@render props.buttonBuyBonus({ anchor: { x: 0, y: 0.5 } })}
</Container>

<MainContainer standard alignVertical="bottom">
    <Container y={drawerTween.current}>
        <Container x={mainLayout.width * 0.5 - 440} y={mainLayout.height - 400}>
            {@render props.buttonMenu({ anchor: 0.5 })}
        </Container>

        <Container x={mainLayout.width * 0.5} y={mainLayout.height - 400}>
            {@render props.buttonBet({ anchor: 0.5 })}
        </Container>

        <Container x={mainLayout.width * 0.5 - 180} y={mainLayout.height - 400}>
            {@render props.buttonAutoSpin({ anchor: 0.5 })}
        </Container>

        <Container x={mainLayout.width * 0.5 + 180} y={mainLayout.height - 400}>
            {@render props.buttonTurbo({ anchor: 0.5 })}
        </Container>
    </Container>

    <Container
        x={mainLayout.width * 0.5}
        y={winY()}
        scale={layoutType === 'tablet' ? 1.8 : 2.5}
    >
        {@render props.amountWin({ stacked: true })}
    </Container>
</MainContainer>

<MainContainer standard alignVertical="bottom">
    {#if stateUi.freeSpinCounterShow}
        <Container x={mainLayout.width * 0.5} y={mainLayout.height - 130}>
            <LabelFreeSpinCounter stacked />
        </Container>
    {:else}
        <Container x={mainLayout.width * 0.5} y={mainLayout.height - 100} scale={2.5}>
            {@render props.amountBet({ stacked: true })}
        </Container>

        <Container x={mainLayout.width * 0.5 - 390} y={mainLayout.height - 85} eventMode="static">
            {@render props.buttonDecrease({ anchor: 0.5 })}
        </Container>

        <Container x={mainLayout.width * 0.5 + 390} y={mainLayout.height - 85} eventMode="static">
            {@render props.buttonIncrease({ anchor: 0.5 })}
        </Container>
    {/if}

    <FadeContainer
        persistent
        show={stateUi.drawerButtonShow}
        oncomplete={drawerButtonFadeComplete}
        y={drawerButtonTween.current}
    >
        <Container x={mainLayout.width * 0.5 + 480} y={mainLayout.height - 105} eventMode="static">
            <ButtonDrawer disabled={!stateUi.drawerButtonShow} anchor={0.5} />
        </Container>
    </FadeContainer>
</MainContainer>

{#if stateUi.menuOpen}
    <MainContainer standard alignVertical="bottom">
        <Container x={mainLayout.width * 0.5 - 440} y={mainLayout.height - 400}>
            <Container y={-190 - 210 * 3}>{@render props.buttonPayTable({ anchor: 0.5 })}</Container>
            <Container y={-190 - 210 * 2}>{@render props.buttonGameRules({ anchor: 0.5 })}</Container>
            <Container y={-190 - 210 * 1}>{@render props.buttonSettings({ anchor: 0.5 })}</Container>
            <Container y={-190}>{@render props.buttonSoundSwitch({ anchor: 0.5 })}</Container>
            <Container>{@render props.buttonMenuClose({ anchor: 0.5 })}</Container>
        </Container>
    </MainContainer>
{/if}