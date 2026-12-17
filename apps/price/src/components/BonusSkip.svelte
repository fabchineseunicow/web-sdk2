<script lang="ts">
	import {
		cancelBonusSkip,
		confirmBonusSkip,
		requestBonusSkip,
		stateBonusSkip,
	} from '../game/bonusSkip.svelte';
</script>

{#if stateBonusSkip.visible && !stateBonusSkip.confirmOpen}
	<button class="bonus-skip" type="button" onclick={requestBonusSkip}>SKIP</button>
{/if}

{#if stateBonusSkip.confirmOpen}
	<div class="bonus-skip-confirm" role="dialog" aria-modal="true" aria-labelledby="bonus-skip-title">
		<div class="bonus-skip-card">
			<p id="bonus-skip-title">A big win is coming.</p>
			<p>This bonus pays over 300× your base bet.</p>
			<div class="bonus-skip-actions">
				<button type="button" onclick={cancelBonusSkip}>Keep playing</button>
				<button class="confirm" type="button" onclick={confirmBonusSkip}>Skip</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.bonus-skip {
		position: fixed;
		top: max(16px, env(safe-area-inset-top));
		left: 50%;
		transform: translateX(-50%);
		z-index: 1100;
		padding: 10px 28px;
		border: 2px solid #f2d48a;
		border-radius: 999px;
		background: rgba(0, 0, 0, 0.72);
		color: #fff;
		font: 700 16px/1 proxima-nova, sans-serif;
		letter-spacing: 0.12em;
		cursor: pointer;
	}

	.bonus-skip-confirm {
		position: fixed;
		inset: 0;
		z-index: 1200;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 24px;
		background: rgba(0, 0, 0, 0.72);
	}

	.bonus-skip-card {
		width: min(420px, 100%);
		padding: 28px 24px 22px;
		border: 2px solid #f2d48a;
		border-radius: 16px;
		background: #141414;
		color: #fff;
		text-align: center;
		font-family: proxima-nova, sans-serif;
	}

	.bonus-skip-card p {
		margin: 0;
	}

	#bonus-skip-title {
		font-size: 28px;
		font-weight: 700;
	}

	.bonus-skip-card p + p {
		margin-top: 10px;
		color: #d7d7d7;
		font-size: 16px;
	}

	.bonus-skip-actions {
		display: flex;
		gap: 12px;
		margin-top: 22px;
	}

	.bonus-skip-actions button {
		flex: 1;
		min-height: 44px;
		border: 0;
		border-radius: 999px;
		background: #2a2a2a;
		color: #fff;
		font: 700 15px/1 proxima-nova, sans-serif;
		cursor: pointer;
	}

	.bonus-skip-actions button.confirm {
		background: #f2d48a;
		color: #141414;
	}
</style>
