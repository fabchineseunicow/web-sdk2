<script lang="ts">
	import { Popup } from 'components-shared';
	import { zIndex } from 'constants-shared/zIndex';
	import { stateModal, stateMetaDerived, type BetModeData } from 'state-shared';

	import BonusCards from './BonusCards.svelte';
	import BetMenuAmountToggle from './BetMenuAmountToggle.svelte';

	type Segment = 'spin' | 'bonus';

	const closeModal = () => {
		stateModal.modal = null;
	};

	const shopModes = $derived(
		stateMetaDerived.betModeMetaList().filter((item: BetModeData) => item.type !== 'default'),
	);

	const activateList = $derived(shopModes.filter((item) => item.type === 'activate'));
	const buyList = $derived(shopModes.filter((item) => item.type === 'buy'));

	let segment = $state<Segment>('spin');
	let scroller = $state<HTMLDivElement | null>(null);
	let canScrollLeft = $state(false);
	let canScrollRight = $state(false);
	let wasOpen = false;

	const activeList = $derived(segment === 'spin' ? activateList : buyList);

	const rows = () => [...document.querySelectorAll<HTMLDivElement>('.shop-card-row')];

	const updateArrows = () => {
		const node = rows()[0] ?? scroller;
		if (!node) {
			canScrollLeft = false;
			canScrollRight = false;
			return;
		}
		canScrollLeft = node.scrollLeft > 4;
		canScrollRight = node.scrollLeft + node.clientWidth < node.scrollWidth - 4;
	};

	const scrollCards = (direction: -1 | 1) => {
		for (const node of rows()) {
			node.scrollBy({ left: direction * 296, behavior: 'smooth' });
		}
	};

	$effect(() => {
		const open = stateModal.modal?.name === 'buyBonus';
		if (open && !wasOpen) segment = activateList.length > 0 ? 'spin' : 'bonus';
		wasOpen = open;
	});

	$effect(() => {
		const node = scroller;
		segment;
		activeList.length;
		if (!node) return;
		for (const row of rows()) row.scrollLeft = 0;
		updateArrows();
		const observer = new ResizeObserver(() => updateArrows());
		for (const row of rows()) observer.observe(row);
		return () => observer.disconnect();
	});
</script>

{#if stateModal.modal?.name === 'buyBonus'}
	<Popup zIndex={zIndex.modal} onclose={closeModal}>
		<div class="shop-modal-root">
			<button class="shop-backdrop" type="button" aria-label="Close" onclick={closeModal}></button>

			<div class="shop-container-box" role="dialog" aria-modal="true" aria-label="Bonus shop">
				<button class="shop-close-x" type="button" onclick={closeModal}>✕</button>

				<div class="shop-bet-header">
					<span class="shop-bet-label">ADJUST BASE PLAY</span>
					<div class="shop-stepper-container">
						<BetMenuAmountToggle />
					</div>
				</div>

				<div class="shop-segments">
					<button
						class="shop-segment"
						class:active={segment === 'spin'}
						type="button"
						aria-pressed={segment === 'spin'}
						onclick={() => (segment = 'spin')}
					>
						SPIN MODE
					</button>
					<button
						class="shop-segment"
						class:active={segment === 'bonus'}
						type="button"
						aria-pressed={segment === 'bonus'}
						onclick={() => (segment = 'bonus')}
					>
						BONUS
					</button>
				</div>

				<div class="shop-scroller">
					<button
						class="shop-arrow"
						type="button"
						aria-label="Previous"
						disabled={!canScrollLeft}
						onclick={() => scrollCards(-1)}
					>
						‹
					</button>

					<div class="shop-card-row" bind:this={scroller} onscroll={updateArrows}>
						{#if activeList.length > 0}
							<BonusCards list={activeList} />
						{:else}
							<p class="shop-empty">Nothing in this section.</p>
						{/if}
					</div>

					<button
						class="shop-arrow"
						type="button"
						aria-label="Next"
						disabled={!canScrollRight}
						onclick={() => scrollCards(1)}
					>
						›
					</button>
				</div>
			</div>
		</div>
	</Popup>
{/if}

<style>
	.shop-modal-root {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		padding: 16px;
		color: #fff;
		font-family: proxima-nova, sans-serif;
	}

	.shop-backdrop {
		position: absolute;
		inset: 0;
		z-index: 1;
		border: 0;
		padding: 0;
		background: rgba(0, 0, 0, 0.85);
		cursor: pointer;
	}

	.shop-container-box {
		position: relative;
		z-index: 2;
		box-sizing: border-box;
		width: min(1100px, 100%);
		max-height: calc(100dvh - 32px);
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: 18px;
		padding: 28px 20px 20px;
		border: 2px solid #f2d48a;
		border-radius: 16px;
		background: #141414;
	}

	.shop-close-x {
		position: absolute;
		top: 12px;
		right: 14px;
		border: 0;
		background: none;
		color: #fff;
		font-size: 28px;
		line-height: 1;
		cursor: pointer;
	}

	.shop-bet-header {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 10px;
		flex: 0 0 auto;
	}

	.shop-bet-label {
		color: #f2d48a;
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.12em;
	}

	.shop-segments {
		display: flex;
		justify-content: center;
		gap: 12px;
		flex: 0 0 auto;
	}

	.shop-segment {
		min-width: 140px;
		min-height: 44px;
		padding: 0 18px;
		border: 2px solid #f2d48a;
		border-radius: 999px;
		background: #2a2a2a;
		color: #fff;
		font: 700 15px/1 proxima-nova, sans-serif;
		letter-spacing: 0.08em;
		cursor: pointer;
	}

	.shop-segment.active {
		background: #f2d48a;
		color: #141414;
	}

	.shop-scroller {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		min-height: 0;
		flex: 1 1 auto;
	}

	.shop-arrow {
		flex: 0 0 44px;
		width: 44px;
		height: 44px;
		border: 2px solid #f2d48a;
		border-radius: 999px;
		background: #141414;
		color: #f2d48a;
		font-size: 28px;
		line-height: 1;
		cursor: pointer;
	}

	.shop-arrow:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.shop-card-row {
		display: flex;
		flex-wrap: nowrap;
		align-items: stretch;
		gap: 16px;
		min-width: 0;
		flex: 1 1 auto;
		overflow-x: scroll;
		overflow-y: hidden;
		padding-bottom: 8px;
		scrollbar-color: #f2d48a #2a2a2a;
		scrollbar-width: thin;
	}

	.shop-card-row::-webkit-scrollbar {
		height: 8px;
	}

	.shop-card-row::-webkit-scrollbar-track {
		background: #2a2a2a;
		border-radius: 999px;
	}

	.shop-card-row::-webkit-scrollbar-thumb {
		background: #f2d48a;
		border-radius: 999px;
	}

	.shop-card-row :global(.bonus-card-wrap) {
		flex: 0 0 280px;
		width: 280px;
		max-width: 280px;
	}

	.shop-empty {
		margin: 0;
		padding: 24px;
		color: #d7d7d7;
		text-align: center;
	}
</style>
