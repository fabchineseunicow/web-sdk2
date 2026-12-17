<script lang="ts">
	import { stateBet, stateModal, type BetModeData } from 'state-shared';
	import { getContextEventEmitter } from 'utils-event-emitter';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import BonusCard from './BonusCard.svelte';
	import { stateBonus } from '../stateBonus.svelte';
	import type { EmitterEventModal } from '../types';

	type Props = {
		list: BetModeData[];
	};

	const props: Props = $props();
	const { eventEmitter } = getContextEventEmitter<EmitterEventModal>();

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
</script>

{#each props.list as betModeData}
	{#if betModeData.type !== 'default'}
		<BonusCard>
			{#snippet title()}
				<div class="title">
					{betModeData.text.title}
				</div>
			{/snippet}

			{#snippet description()}
				{#if betModeData?.text?.description}
					<div class="description">
						{betModeData.text.description}
					</div>
				{/if}
			{/snippet}

			{#snippet price()}
				<div class="price">
					{numberToCurrencyString(stateBet.betAmount * betModeData.costMultiplier)}
				</div>
			{/snippet}

			{#snippet button()}
				<button
					class="card-action"
					type="button"
					disabled={stateBet.betAmount <= 0}
					onclick={() => selectMode(betModeData)}
				>
					{betModeData.text.button}
				</button>
			{/snippet}
		</BonusCard>
	{/if}
{/each}

<style lang="scss">
	.title {
		font-size: 22px;
		line-height: 1.15;
		font-weight: 700;
		text-align: center;
		color: #fff;
	}

	.description {
		font-size: 15px;
		line-height: 1.4;
		text-align: center;
		color: #d7d7d7 !important;
		white-space: pre-line;
	}

	.description:empty {
		display: none;
	}

	.price {
		margin-top: auto;
		font-size: 16px;
		line-height: 1;
		font-weight: 700;
		text-align: center;
		color: #fff;
		white-space: nowrap;
	}

	.card-action {
		width: 100%;
		min-height: 44px;
		border: 0;
		border-radius: 999px;
		background: #f2d48a;
		color: #141414 !important;
		font: 700 15px/1 proxima-nova, sans-serif;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		cursor: pointer;
	}

	.card-action:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}
</style>
