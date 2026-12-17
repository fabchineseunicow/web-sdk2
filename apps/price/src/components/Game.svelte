<script lang="ts">
	import { onMount } from 'svelte';

	import { EnablePixiExtension } from 'components-pixi';
	import { EnableHotkey } from 'components-shared';
	import { MainContainer } from 'components-layout';
	import { App, Text, REM } from 'pixi-svelte';
	import { stateModal, stateUrlDerived } from 'state-shared';

	import { UI, UiGameName } from 'components-ui-pixi';
	import { GameVersion, Modals } from 'components-ui-html';

	import { getContext } from '../game/context';
	import { startSymbolIdle } from '../game/stateGame.svelte';
	import EnableSound from './EnableSound.svelte';
	import EnableGameActor from './EnableGameActor.svelte';
	import ResumeBet from './ResumeBet.svelte';
	import Sound from './Sound.svelte';
	import Background from './Background.svelte';
	import LoadingScreen from './LoadingScreen.svelte';
	import BoardFrame from './BoardFrame.svelte';
	import Board from './Board.svelte';
	import Anticipations from './Anticipations.svelte';
	import Win from './Win.svelte';
	import FreeSpinIntro from './FreeSpinIntro.svelte';
	import FreeSpinCounter from './FreeSpinCounter.svelte';
	import FreeSpinOutro from './FreeSpinOutro.svelte';
	import Transition from './Transition.svelte';
	import ExpandingWilds from './ExpandingWilds.svelte';
	import CheeseMascot from './CheeseMascot.svelte';
	import BonusFly from './BonusFly.svelte';
	import StickyBoard from './StickyBoard.svelte';
	import BonusSkip from './BonusSkip.svelte';
	import BonusShop from './BonusShop.svelte';
	import I18nTest from './I18nTest.svelte';

	const context = getContext();

	$effect(() => {
		const busy = context.stateGame.board.some(
			(reel) =>
				reel.reelState.motion !== 'stopped' ||
				reel.reelState.symbols.some(
					(symbol) =>
						symbol.symbolState === 'win' ||
						symbol.symbolState === 'spin' ||
						symbol.symbolState === 'land',
				),
		);
		if (busy) context.stateGame.symbolIdle = null;
	});

	onMount(() => {
		if (!stateUrlDerived.replay()) {
			context.stateLayout.showLoadingScreen = true;
		}
		return startSymbolIdle();
	});

	context.eventEmitter.subscribeOnMount({
		buyBonusConfirm: () => {
			stateModal.modal = { name: 'buyBonusConfirm' };
		},
	});
</script>

<App>
	<EnableSound />
	<EnableHotkey />
	<EnableGameActor />
	<EnablePixiExtension />

	{#if context.stateLayout.showLoadingScreen}
		<LoadingScreen onloaded={() => (context.stateLayout.showLoadingScreen = false)} />
	{:else}
		<Background />
		<!--
			The reason why <Sound /> is rendered after clicking the loading screen:
			"Autoplay with sound is allowed if: The user has interacted with the domain (click, tap, etc.)."
			Ref: https://developer.chrome.com/blog/autoplay
		-->
		<Sound />

		<MainContainer>
			<BoardFrame />
		</MainContainer>

		<MainContainer>
			<Board />
			<Anticipations />
			<ExpandingWilds />
			<StickyBoard />
		</MainContainer>
		<ResumeBet />

		<UI>
			{#snippet gameName()}
				<UiGameName name="Goobr Drop" />
			{/snippet}
			{#snippet logo()}
				<Text
					anchor={{ x: 1, y: 0 }}
					text=""
					style={{
						fontFamily: 'proxima-nova',
						fontSize: REM * 1.5,
						fontWeight: '600',
						lineHeight: REM * 2,
						fill: 0xffffff,
					}}
				/>
			{/snippet}
		</UI>
		<CheeseMascot />
		<Win />
		<FreeSpinIntro />
		{#if ['desktop', 'landscape'].includes(context.stateLayoutDerived.layoutType())}
			<FreeSpinCounter />
		{/if}
		<FreeSpinOutro />
		<Transition />
		<BonusFly />

		<I18nTest />
	{/if}
</App>

<Modals>
	{#snippet version()}
		<GameVersion version="0.0.0" />
	{/snippet}
	{#snippet buyBonus()}
		<BonusShop />
	{/snippet}
</Modals>

<BonusSkip />
