<script lang="ts">
	import { base } from '$app/paths';
	import { OnHotkey } from 'components-shared';
	import { i18nDerived, stateBonus, stateBonusDerived } from 'components-ui-html';
	import { zIndex } from 'constants-shared/zIndex';
	import {
		INFINITY_MARK,
		stateBet,
		stateBetDerived,
		stateConfig,
		stateMetaDerived,
		stateModal,
		stateUi,
		type BetModeData,
	} from 'state-shared';
	import { getContextEventEmitter } from 'utils-event-emitter';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import type { EmitterEventModal } from 'components-ui-html';

	const { eventEmitter } = getContextEventEmitter<EmitterEventModal>();

	const artSrc: Record<string, string> = {
		superspin: `${base}/assets/sprites/multiplier/mult5x.webp`,
		super: `${base}/assets/sprites/buyBonus/superWild50.png`,
		fuspins: `${base}/assets/sprites/multiplier/multMax.webp`,
	};
	const regularScatter = `${base}/assets/sprites/buyBonus/regularScatter.png`;

	const artTint: Record<string, string> = {
		superspin: 'linear-gradient(180deg, #241448 0%, #101828 100%)',
		regular: 'linear-gradient(180deg, #2a1844 0%, #140e1c 100%)',
		super: 'linear-gradient(180deg, #12301c 0%, #101410 100%)',
		mystery: 'linear-gradient(180deg, #30101c 0%, #16080e 100%)',
		fuspins: 'linear-gradient(180deg, #300814 0%, #12060a 100%)',
	};

	const volatility: Record<string, { left: string; right: string; fill: number; color: string }> = {
		superspin: { left: 'EXTRA', right: 'SUPER', fill: 0.34, color: '#7dff4f' },
		regular: { left: 'REGULAR', right: 'SUPER', fill: 0.52, color: '#d6e24a' },
		super: { left: 'REGULAR', right: 'SUPER', fill: 0.74, color: '#f0b429' },
		mystery: { left: 'SPIN', right: 'BONUS', fill: 0.82, color: '#ff3b3b' },
		fuspins: { left: 'MINI', right: 'MAX', fill: 1, color: '#8d1528' },
	};

	const cards = $derived(
		stateMetaDerived
			.betModeMetaList()
			.filter((item) => item.type !== 'default')
			.sort((a, b) => a.costMultiplier - b.costMultiplier),
	);

	const options = $derived(stateConfig.betAmountOptions);
	const betIndex = $derived.by(() => {
		const index = options.indexOf(stateBet.betAmount);
		return index < 0 ? 0 : index;
	});
	const betProgress = $derived(options.length <= 1 ? 1 : betIndex / (options.length - 1));

	const confirming = $derived(stateModal.modal?.name === 'buyBonusConfirm');
	const selected = $derived(stateBonusDerived.selectedBetModeData());

	const getActionLabel = (label?: string) =>
		label?.trim().toUpperCase() === 'BUY' ? 'PLAY' : (label ?? 'PLAY');

	const close = () => {
		stateModal.modal = null;
	};

	const dismissConfirm = () => {
		stateModal.modal = { name: 'buyBonus' };
	};

	const onEscape = () => {
		if (confirming) dismissConfirm();
		else close();
	};

	const handleConfirm = (event: MouseEvent) => {
		event.preventDefault();
		event.stopPropagation();
		const data = selected;
		if (!data) return;

		stateBet.activeBetModeKey = stateBonus.selectedBetModeKey;
		if (data.type === 'buy') eventEmitter.broadcast({ type: 'bet' });
		if (data.type === 'activate') {
			stateUi.autoSpinsLossLimitText = INFINITY_MARK;
			stateUi.autoSpinsSingleWinLimitText = INFINITY_MARK;
		}
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateModal.modal = null;
	};

	const stepBet = (direction: -1 | 1) => {
		const next = options[betIndex + direction];
		if (next === undefined) return;
		stateBetDerived.setBetAmount(next);
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};

	const slideBet = (event: Event) => {
		const index = Number((event.currentTarget as HTMLInputElement).value);
		const next = options[index];
		if (next === undefined || next === stateBet.betAmount) return;
		stateBetDerived.setBetAmount(next);
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};

	const selectMode = (betModeData: BetModeData) => {
		const totalCost = stateBet.betAmount * betModeData.costMultiplier;
		if (stateBet.balanceAmount < totalCost) {
			stateModal.modal = { name: 'insufficientBalance' };
			return;
		}
		stateBonus.selectedBetModeKey = betModeData.mode;
		eventEmitter.broadcast({ type: 'buyBonusConfirm' });
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};

	const onBackdrop = (event: MouseEvent) => {
		if (event.target === event.currentTarget) close();
	};
</script>

{#if stateModal.modal?.name === 'buyBonus' || confirming}
	<div
		class="shop"
		style:z-index={zIndex.modal}
		role="dialog"
		aria-modal="true"
		aria-label="Bonus"
		onclick={onBackdrop}
	>
		<header class="top" class:above={confirming}>
			<div class="brand">
				<div class="brand-name">BONUS</div>
				<div class="brand-bar"></div>
			</div>
			<button class="close" type="button" aria-label="Close" onclick={close}>×</button>
		</header>

		<div class="row">
			{#each cards as betModeData (betModeData.mode)}
				{@const vol = volatility[betModeData.mode]}
				<article class="card">
					<h2 class="title">{betModeData.text.title}</h2>
					<div class="art" style:background={artTint[betModeData.mode] ?? '#14161c'}>
						{#if betModeData.mode === 'regular'}
							<div class="scatter-fan">
								<img class="scatter side left" src={regularScatter} alt="" />
								<img class="scatter side right" src={regularScatter} alt="" />
								<img class="scatter mid" src={regularScatter} alt="" />
							</div>
						{:else if artSrc[betModeData.mode]}
							<img src={artSrc[betModeData.mode]} alt="" />
						{:else}
							<div class="mark">?</div>
						{/if}
					</div>
					{#if vol}
						<div class="vol">
							<div class="vol-labels">
								<span>{vol.left}</span>
								<span>{vol.right}</span>
							</div>
							<div class="vol-track">
								<div class="vol-fill" style:width="{vol.fill * 100}%" style:background={vol.color}></div>
							</div>
							<div class="vol-caption">VOLATILITY</div>
						</div>
					{/if}
					<div class="price">{numberToCurrencyString(stateBet.betAmount * betModeData.costMultiplier)}</div>
					<button
						class="action"
						type="button"
						disabled={stateBet.betAmount <= 0}
						onclick={() => selectMode(betModeData)}
					>
						{getActionLabel(betModeData.text.button)}
					</button>
				</article>
			{/each}
		</div>

		<div class="dock">
			<div class="dock-stats">
				<div class="stat">
					<div class="stat-label">BALANCE</div>
					<div class="stat-value">{numberToCurrencyString(stateBet.balanceAmount)}</div>
				</div>
				<div class="stat bet-stat">
					<div class="stat-label">PLAY</div>
					<div class="bet-line">
						<button
							class="chev"
							type="button"
							aria-label="Decrease play"
							disabled={betIndex <= 0}
							onclick={() => stepBet(-1)}>‹</button
						>
						<div class="stat-value">{numberToCurrencyString(stateBet.betAmount)}</div>
						<button
							class="chev"
							type="button"
							aria-label="Increase play"
							disabled={betIndex >= options.length - 1}
							onclick={() => stepBet(1)}>›</button
						>
					</div>
				</div>
			</div>
			<input
				class="slider"
				type="range"
				min="0"
				max={Math.max(options.length - 1, 0)}
				step="1"
				value={betIndex}
				aria-label="Play"
				style:background="linear-gradient(90deg, #ff2f86 {betProgress * 100}%, #3a3d46 {betProgress * 100}%)"
				oninput={slideBet}
			/>
		</div>

		{#if confirming && selected}
			<div class="confirm-layer" onclick={dismissConfirm} role="presentation">
				<div
					class="confirm"
					role="dialog"
					aria-modal="true"
					aria-label={selected.text.title}
					onclick={(event) => event.stopPropagation()}
				>
					<h2 class="confirm-title">{selected.text.title}</h2>
					<div class="confirm-art" style:background={artTint[selected.mode] ?? '#14161c'}>
						{#if selected.mode === 'regular'}
							<div class="scatter-fan">
								<img class="scatter side left" src={regularScatter} alt="" />
								<img class="scatter side right" src={regularScatter} alt="" />
								<img class="scatter mid" src={regularScatter} alt="" />
							</div>
						{:else if artSrc[selected.mode]}
							<img src={artSrc[selected.mode]} alt="" />
						{:else}
							<div class="mark">?</div>
						{/if}
					</div>
					{#if selected.text.description || selected.text.dialog}
						<p class="confirm-copy">{selected.text.description || selected.text.dialog}</p>
					{/if}
					<button class="confirm-btn" type="button" onclick={handleConfirm}>
						{i18nDerived.confirm()}
					</button>
				</div>
			</div>
		{/if}
	</div>
	<OnHotkey hotkey="Escape" onpress={onEscape} />
{/if}

<style>
	.shop {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 18px;
		box-sizing: border-box;
		padding: 28px 28px 22px;
		background: rgba(6, 6, 10, 0.72);
		color: #fff;
		font-family: proxima-nova, sans-serif;
	}

	.top,
	.row,
	.dock {
		position: relative;
		z-index: 1;
		width: min(1180px, 100%);
	}

	.top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
	}

	.top.above {
		z-index: 3;
	}

	.brand-name {
		font-size: 22px;
		font-weight: 800;
		letter-spacing: 0.04em;
		line-height: 1;
	}

	.brand-bar {
		width: 34px;
		height: 4px;
		margin-top: 8px;
		border-radius: 2px;
		background: #ff2f86;
	}

	.close {
		width: 36px;
		height: 36px;
		border: 1px solid #3a3d46;
		border-radius: 8px;
		background: #1b1d22;
		color: #fff;
		font-size: 22px;
		line-height: 1;
		cursor: pointer;
	}

	.row {
		display: flex;
		align-items: stretch;
		gap: 14px;
		overflow-x: auto;
		scrollbar-width: none;
	}

	.row::-webkit-scrollbar {
		display: none;
	}

	.card {
		box-sizing: border-box;
		flex: 1 0 200px;
		max-width: 250px;
		min-width: 200px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 12px 10px;
		border: 1px solid #343842;
		border-radius: 10px;
		background: #1b1d22;
	}

	.title {
		min-height: 2.4em;
		margin: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		font-weight: 800;
		letter-spacing: 0.06em;
		line-height: 1.15;
		text-align: center;
		text-transform: uppercase;
	}

	.art {
		height: 148px;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: 6px;
	}

	.art img {
		max-width: 92%;
		max-height: 92%;
		object-fit: contain;
	}

	.scatter-fan {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.art .scatter,
	.confirm-art .scatter {
		position: absolute;
		width: auto;
		max-width: none;
		max-height: none;
	}

	.scatter.mid,
	.scatter.side {
		left: 50%;
		bottom: 28%;
		transform-origin: center bottom;
	}

	.scatter.mid {
		height: 58%;
		transform: translateX(-50%);
		z-index: 2;
	}

	.scatter.side {
		height: 50%;
		z-index: 1;
	}

	.scatter.left {
		transform: translateX(-110%) rotate(-14deg);
	}

	.scatter.right {
		transform: translateX(10%) rotate(14deg);
	}

	.mark {
		font-size: 108px;
		font-weight: 900;
		line-height: 0.8;
		color: #ff3ad4;
		-webkit-text-stroke: 8px #12304c;
		paint-order: stroke fill;
		filter: drop-shadow(0 0 10px #39e7ff);
	}

	.vol {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.vol-labels {
		display: flex;
		justify-content: space-between;
		color: #d0d0d4;
		font-size: 10px;
		font-weight: 800;
		letter-spacing: 0.04em;
	}

	.vol-track {
		height: 6px;
		overflow: hidden;
		border-radius: 999px;
		background: #2a2d33;
	}

	.vol-fill {
		height: 100%;
		border-radius: 999px;
	}

	.vol-caption {
		color: #8d9098;
		font-size: 9px;
		font-weight: 800;
		letter-spacing: 0.16em;
		text-align: center;
	}

	.price {
		margin-top: 4px;
		font-size: 26px;
		font-weight: 800;
		line-height: 1;
		text-align: center;
	}

	.action {
		width: 100%;
		height: 40px;
		margin-top: auto;
		border: 0;
		border-radius: 6px;
		background: #2c2f36;
		color: #fff;
		font: 800 13px/1 proxima-nova, sans-serif;
		letter-spacing: 0.14em;
		cursor: pointer;
	}

	.action:hover {
		background: #3a3e48;
	}

	.action:disabled {
		cursor: not-allowed;
		opacity: 0.45;
	}

	.dock {
		box-sizing: border-box;
		width: min(460px, 100%);
		margin-top: 6px;
		padding: 12px 18px 14px;
		border: 2px solid #f2f2f2;
		border-radius: 16px;
		background: #14161a;
	}

	.dock-stats {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 12px;
	}

	.stat-label {
		font-size: 11px;
		font-weight: 800;
		letter-spacing: 0.14em;
	}

	.stat-value {
		font-size: 22px;
		font-weight: 800;
		line-height: 1.1;
	}

	.bet-stat {
		text-align: center;
	}

	.bet-line {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
	}

	.chev {
		border: 0;
		padding: 0 4px;
		background: none;
		color: #fff;
		font-size: 28px;
		line-height: 1;
		cursor: pointer;
	}

	.chev:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.slider {
		width: 100%;
		height: 18px;
		margin: 10px 0 0;
		appearance: none;
		border-radius: 999px;
		cursor: pointer;
	}

	.slider::-webkit-slider-thumb {
		appearance: none;
		width: 16px;
		height: 16px;
		border: 0;
		border-radius: 50%;
		background: #fff;
	}

	.slider::-moz-range-thumb {
		width: 16px;
		height: 16px;
		border: 0;
		border-radius: 50%;
		background: #fff;
	}

	.confirm-layer {
		position: absolute;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: rgba(0, 0, 0, 0.45);
	}

	.confirm {
		box-sizing: border-box;
		width: min(340px, 100%);
		max-height: calc(100dvh - 48px);
		overflow: auto;
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 14px 14px 16px;
		border: 3px solid #fff;
		border-radius: 14px;
		background: #101216;
		box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55);
	}

	.confirm-title {
		margin: 0;
		font-size: 18px;
		font-weight: 800;
		letter-spacing: 0.06em;
		line-height: 1.15;
		text-align: center;
		text-transform: uppercase;
	}

	.confirm-art {
		height: 168px;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border-radius: 8px;
	}

	.confirm-art img {
		max-width: 92%;
		max-height: 92%;
		object-fit: contain;
	}

	.confirm-copy {
		margin: 0;
		color: #fff;
		font-size: 15px;
		font-weight: 600;
		line-height: 1.35;
		text-align: center;
		white-space: pre-line;
	}

	.confirm-btn {
		width: 100%;
		height: 48px;
		border: 0;
		border-radius: 8px;
		background: #2bd56a;
		color: #fff;
		font: 800 15px/1 proxima-nova, sans-serif;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		cursor: pointer;
	}

	.confirm-btn:hover {
		background: #3ae07a;
	}

	.confirm-btn:active {
		background: #22b85a;
	}
</style>