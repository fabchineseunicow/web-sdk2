<script lang="ts">
	import { OnHotkey } from 'components-shared';
	import { Button } from 'components-pixi';
	import { Container, Rectangle, Text } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { stateBet, stateBetDerived, stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';

	import UiFadeContainer from './UiFadeContainer.svelte';
	import LabelWin from './LabelWin.svelte';
	import LabelBet from './LabelBet.svelte';
	import ButtonPayTable from './ButtonPayTable.svelte';
	import ButtonGameRules from './ButtonGameRules.svelte';
	import ButtonSettings from './ButtonSettings.svelte';
	import ButtonMenu from './ButtonMenu.svelte';
	import ButtonMenuClose from './ButtonMenuClose.svelte';
	import ButtonSoundSwitch from './ButtonSoundSwitch.svelte';
	import LabelFreeSpinCounter from './LabelFreeSpinCounter.svelte';
	import { getContext } from '../context';
	import type { LayoutUiProps } from '../types';
	import { UI_BASE_FONT_SIZE, UI_BASE_SIZE } from '../constants';
	import { i18nDerived } from '../i18n/i18nDerived';

	type Props = {
		gameName: LayoutUiProps['gameName'];
		logo: LayoutUiProps['logo'];
	};

	const props: Props = $props();
	const context = getContext();
	const sizes = { width: UI_BASE_SIZE * 1.6, height: UI_BASE_SIZE };

	const replayAgain = () => {
		if (!context.stateXstateDerived.isIdle()) return;
		if (!stateBet.replayRound) return;
		stateBet.winBookEventAmount = 0;
		stateBet.betToResume = JSON.parse(JSON.stringify({
			...stateBet.replayRound,
			event: '0',
			active: true,
		}));
		context.eventEmitter.broadcast({ type: 'resumeBet' });
	};

	const multiplier = $derived(stateBetDerived.betCostMultiplier());
</script>

<OnHotkey hotkey="Space" onpress={replayAgain} />

<UiFadeContainer>
	<Container x={20}>
		{@render props.gameName()}
	</Container>

	<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
		{@render props.logo()}
	</Container>

	<MainContainer standard alignVertical="bottom">
		{#if stateUi.freeSpinCounterShow && ['portrait', 'tablet'].includes(context.stateLayoutDerived.layoutType())}
			<Container x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5} y={120}>
				<LabelFreeSpinCounter stacked />
			</Container>
		{/if}

		<Container
			x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5}
			y={context.stateLayoutDerived.mainLayoutStandard().height - 270}
			scale={0.8}
		>
			<LabelWin stacked />
		</Container>

		<Container
			x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5}
			y={context.stateLayoutDerived.mainLayoutStandard().height - 150}
			scale={0.8}
		>
			<LabelBet stacked />
		</Container>

		{#if multiplier !== 1}
			<Container
				x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5}
				y={context.stateLayoutDerived.mainLayoutStandard().height - 95}
			>
				<Text
					anchor={0.5}
					text={`${multiplier}x applied`}
					style={{
						fill: 0xffffff,
						fontSize: UI_BASE_FONT_SIZE,
						fontFamily: 'proxima-nova',
						fontWeight: '600',
					}}
				/>
			</Container>
		{/if}

		<Container
			x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5 + 220}
			y={context.stateLayoutDerived.mainLayoutStandard().height - 150}
		>
			<Button {sizes} onpress={replayAgain} disabled={!context.stateXstateDerived.isIdle()}>
				{#snippet children({ center })}
					<Container {...center}>
						<Text
							anchor={0.5}
							text={i18nDerived.replay()}
							style={{
								fill: 0xffffff,
								fontSize: UI_BASE_FONT_SIZE,
								fontFamily: 'proxima-nova',
								fontWeight: '700',
							}}
						/>
					</Container>
				{/snippet}
			</Button>
		</Container>

		<Container
			x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5 - 350}
			y={context.stateLayoutDerived.mainLayoutStandard().height - 270 - 15}
			scale={0.7}
		>
			<ButtonMenu />
		</Container>
	</MainContainer>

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

		<MainContainer standard alignVertical="bottom">
			<Container
				x={context.stateLayoutDerived.mainLayoutStandard().width * 0.5 - 350}
				y={context.stateLayoutDerived.mainLayoutStandard().height - 270 - 15}
			>
				<Container scale={0.8} y={0 * 0.5 - 150 - 170 * 3}>
					<ButtonPayTable anchor={0.5} />
				</Container>

				<Container scale={0.8} y={0 * 0.5 - 150 - 170 * 2}>
					<ButtonGameRules anchor={0.5} />
				</Container>

				<Container scale={0.8} y={0 * 0.5 - 150 - 170 * 1}>
					<ButtonSettings anchor={0.5} />
				</Container>

				<Container scale={0.8} y={0 * 0.5 - 150}>
					<ButtonSoundSwitch anchor={0.5} />
				</Container>

				<Container scale={0.8} y={0 * 0.5}>
					<ButtonMenuClose anchor={0.5} />
				</Container>
			</Container>
		</MainContainer>
	{/if}
</UiFadeContainer>
