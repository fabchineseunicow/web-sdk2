<script lang="ts" module>
	import type { WinLevelData } from '../game/winLevelMap';

	export type EmitterEventWin =
		| { type: 'winShow' }
		| { type: 'winHide' }
		| { type: 'winUpdate'; amount: number; winLevelData: WinLevelData };
</script>

<script lang="ts">
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { BitmapText, Container, Sprite } from 'pixi-svelte';
	import { FadeContainer, WinCountUpProvider, ResponsiveBitmapText } from 'components-pixi';
	import { waitForResolve } from 'utils-shared/wait';
	import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
	import { stateBetDerived } from 'state-shared';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { CanvasSizeRectangle, MainContainer } from 'components-layout';
	import { OnMount } from 'components-shared';

	import WinCoins from './WinCoins.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import { BOARD_SIZES, SYMBOL_SIZE } from '../game/constants';
	import { getContext } from '../game/context';

	const WIN_TITLES = {
		big: { key: 'bigWinTitle', w: 684, h: 167 },
		mega: { key: 'megaWinTitle', w: 709, h: 130 },
		epic: { key: 'epicWinTitle', w: 681, h: 165 },
		max: { key: 'maxWinTitle', w: 695, h: 165 },
	} as const;

	type WinTitle = keyof typeof WIN_TITLES;

	// Book amounts are the bet multiplier times this scale, so 20,000x is 2,000,000.
	const winCapMultiplier = () => stateBetDerived.activeBetMode()?.maxWin ?? 20000;

	const COUNT_MARKS = [100, 500, 1000, 2500, 5000, 10000];
	const LEVEL_PAUSE_MS = 100;
	// Average multipliers per second. Each later level starts faster than the one before it.
	const BASE_RATE = 40;
	const RATE_GROWTH = 1.9;

	const TITLE_AT: { mult: number; alias: WinTitle }[] = [
		{ mult: 100, alias: 'big' },
		{ mult: 1000, alias: 'mega' },
		{ mult: 5000, alias: 'epic' },
	];

	type CountStep = { at: number; ms: number; pause: number };

	const countSteps = (total: number): CountStep[] => {
		const cap = winCapMultiplier();
		const marks = [...COUNT_MARKS];
		if (!marks.includes(cap)) marks.push(cap);
		marks.sort((a, b) => a - b);

		const totalMult = total / BOOK_AMOUNT_MULTIPLIER;
		const stops = marks.filter((mult) => mult < totalMult - 0.001);
		stops.push(totalMult);

		const steps: CountStep[] = [];
		let from = 0;
		stops.forEach((mult, index) => {
			const span = Math.max(mult - from, 0.001);
			const rate = BASE_RATE * RATE_GROWTH ** index;
			const ms = Math.max(500, (span / rate) * 1000);
			const last = index === stops.length - 1;
			steps.push({
				at: last ? total : mult * BOOK_AMOUNT_MULTIPLIER,
				ms,
				pause: LEVEL_PAUSE_MS,
			});
			from = mult;
		});
		return steps;
	};

	const nextStopAmount = (current: number, total: number) => {
		const next = countSteps(total).find((step) => step.at > current + 0.5);
		return next ? next.at : total;
	};

	// No title until the count reaches that level.
	// Max appears when a max win lands, or when the count hits the 20,000x cap.
	const titleForCount = (finalAlias: string, counted: number, total: number): WinTitle | null => {
		const mult = counted / BOOK_AMOUNT_MULTIPLIER;
		const cap = winCapMultiplier();
		const reachedMax =
			mult + 1e-3 >= cap || (finalAlias === 'max' && total > 0 && counted + 0.5 >= total);
		if (reachedMax) return 'max';
		const allowed = { big: 0, superwin: 0, mega: 1, epic: 2, max: 3 }[finalAlias] ?? 0;
		let best: WinTitle | null = null;
		let bestRank = -1;
		for (const level of TITLE_AT) {
			const rank = { big: 0, mega: 1, epic: 2, max: 3 }[level.alias];
			if (mult + 1e-4 >= level.mult && rank <= allowed && rank > bestRank) {
				best = level.alias;
				bestRank = rank;
			}
		}
		return best;
	};

	// Stays at full speed until the count is almost on the level, then crawls through the last few percent.
	const arriveEase = (t: number) => {
		const fastUntil = 0.22;
		const fastCover = 0.97;
		if (t <= fastUntil) return (t / fastUntil) * fastCover;
		const u = (t - fastUntil) / (1 - fastUntil);
		return fastCover + (1 - fastCover) * (1 - (1 - u) ** 4);
	};

	const WIN_COUNT_SIZE = 189;
	const countUpDigits = (value: string) => value.replace(/[^0-9,.]/g, '');

	const context = getContext();

	let show = $state(false);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();
	let oncomplete = $state(() => {});
	let onCountUpComplete = $state(() => {});
	let shownAmount = $state(0);
	let countDone = $state(false);
	let skipTarget: number | null = null;
	let stopCount = () => {};

	context.eventEmitter.subscribeOnMount({
		bonusSkip: () => {
			stopCount();
			const resolve = oncomplete;
			oncomplete = () => {};
			show = false;
			resolve();
		},
		winShow: () => (show = true),
		winHide: () => {
			stopCount();
			show = false;
		},
		winUpdate: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			if (emitterEvent.winLevelData.type === 'big') startBigCount();
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});

	const animateTo = (target: number, ms: number, alive: { stop: boolean }) =>
		new Promise<void>((resolve) => {
			const from = shownAmount;
			const start = performance.now();
			const frame = (now: number) => {
				if (alive.stop) return resolve();
				if (skipTarget !== null) {
					shownAmount = Math.max(shownAmount, Math.min(amount, skipTarget));
					skipTarget = null;
					return resolve();
				}
				const t = ms <= 0 ? 1 : Math.min(1, (now - start) / ms);
				shownAmount = from + (target - from) * arriveEase(t);
				if (t < 1) requestAnimationFrame(frame);
				else {
					shownAmount = target;
					resolve();
				}
			};
			requestAnimationFrame(frame);
		});

	const hold = (ms: number, alive: { stop: boolean }) =>
		new Promise<void>((resolve) => {
			const start = performance.now();
			const frame = (now: number) => {
				if (alive.stop || skipTarget !== null) return resolve();
				if (now - start >= ms) resolve();
				else requestAnimationFrame(frame);
			};
			requestAnimationFrame(frame);
		});

	const startBigCount = () => {
		stopCount();
		const total = amount;
		const alive = { stop: false };
		stopCount = () => {
			alive.stop = true;
		};
		skipTarget = null;
		shownAmount = 0;
		countDone = false;
		const steps = countSteps(total);

		void (async () => {
			for (const step of steps) {
				if (alive.stop) return;
				if (shownAmount < step.at - 0.01) await animateTo(step.at, step.ms, alive);
				if (alive.stop) return;
				if (step.pause > 0 && Math.abs(shownAmount - step.at) < 1) await hold(step.pause, alive);
			}
			if (alive.stop) return;
			shownAmount = total;
			countDone = true;
		})();
	};

	const skipBigWin = () => {
		if (countDone || shownAmount >= amount - 0.5) {
			countDone = true;
			skipTarget = amount;
			oncomplete();
			return;
		}
		skipTarget = nextStopAmount(shownAmount, amount);
	};
</script>

<FadeContainer {show}>
	{#if winLevelData}
		{@const isBigWin = winLevelData.type === 'big'}
		{@const duration = winLevelData.presentDuration}
		<WinCountUpProvider {amount} {duration} oncomplete={() => onCountUpComplete()}>
			{#snippet children({ countUpAmount, startCountUp, finishCountUp, countUpCompleted })}
				{@const displayAmount = isBigWin ? shownAmount : countUpAmount}
				{@const amountText = bookEventAmountToCurrencyString(displayAmount)}
				{@const countDigits = countUpDigits(amountText)}
				{@const finalDigits = countUpDigits(bookEventAmountToCurrencyString(amount))}
				{@const pixelsPerWorld =
					(context.stateApp.pixiApplication?.renderer.resolution ||
						devicePixelRatio.current ||
						1) *
					(context.stateLayoutDerived.mainLayout().scale || 1)}
				{@const countFontSize = (() => {
					const native = WIN_COUNT_SIZE / pixelsPerWorld;
					const approx = Math.max(finalDigits.length, 1) * native * 0.78;
					return native * Math.min(1, (BOARD_SIZES.width * 0.9) / approx);
				})()}
				{@const titleName = isBigWin ? titleForCount(winLevelData.alias, shownAmount, amount) : null}
				{@const titleArt = titleName ? WIN_TITLES[titleName] : undefined}
				{@const titleSize = titleArt
					? (() => {
							const nativeW = titleArt.w / pixelsPerWorld;
							const nativeH = titleArt.h / pixelsPerWorld;
							const fit = Math.min(1, (BOARD_SIZES.width * 0.92) / nativeW);
							return { width: nativeW * fit, height: nativeH * fit };
						})()
					: undefined}
				{@const slotH = (WIN_TITLES.big.h / pixelsPerWorld) * Math.min(1, (BOARD_SIZES.width * 0.92) / (WIN_TITLES.big.w / pixelsPerWorld))}
				{@const bannerY = -BOARD_SIZES.height * 0.5 + slotH * 0.5 + 6}
				{@const amountY = bannerY + slotH * 0.5 + 132}

				{#if isBigWin}
					<CanvasSizeRectangle backgroundColor={0x000000} backgroundAlpha={0.4} />
				{/if}

				<OnMount onmount={() => { if (!isBigWin) startCountUp(); }} />

				{#if !isBigWin}
					<WinCoins emit={!countUpCompleted} levelAlias={winLevelData?.alias} />
				{/if}

				<MainContainer>
					<Container
						x={context.stateGameDerived.boardLayout().x}
						y={context.stateGameDerived.boardLayout().y}
					>
						{#if titleArt && titleSize}
							<Sprite
								key={titleArt.key}
								anchor={0.5}
								y={bannerY}
								width={titleSize.width}
								height={titleSize.height}
							/>
						{/if}
						{#if isBigWin}
							<BitmapText
								anchor={0.5}
								y={amountY}
								text={countDigits}
								style={{
									fontFamily: 'winCount',
									fontSize: countFontSize,
								}}
							/>
						{:else}
							<ResponsiveBitmapText
								anchor={0.5}
								maxWidth={context.stateLayoutDerived.canvasSizes().width /
									context.stateLayoutDerived.mainLayout().scale}
								text={amountText}
								style={{
									fontFamily: 'gold',
									fontSize: SYMBOL_SIZE,
									align: 'center',
									fontWeight: 'bold',
									letterSpacing: 0,
								}}
							/>
						{/if}
					</Container>
				</MainContainer>

				<PressToContinue
					onpress={() => {
						if (!isBigWin) {
							if (countUpCompleted) oncomplete();
							else finishCountUp();
							return;
						}
						if (countDone) oncomplete();
						else skipBigWin();
					}}
				/>
			{/snippet}
		</WinCountUpProvider>
	{/if}
</FadeContainer>
