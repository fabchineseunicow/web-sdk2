<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		title: Snippet;
		description: Snippet;
		price: Snippet;
		button: Snippet;
	};

	const props: Props = $props();
</script>

<div class="bonus-card-wrap">
	<div class="info">
		{@render props.title()}
		{@render props.description()}
		{@render props.price()}
	</div>
	{@render props.button()}
</div>

<style lang="scss">
	.bonus-card-wrap {
		box-sizing: border-box;
		width: min(340px, 100%);
		flex: 1 1 280px;
		max-width: 340px;
		padding: 28px 24px 22px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 22px;
		border: 2px solid #f2d48a;
		border-radius: 16px;
		background: #141414;
		color: #fff;
		text-align: center;
		font-family: proxima-nova, sans-serif;
	}

	.info {
		display: flex;
		flex-direction: column;
		gap: 10px;
		flex: 1;
	}
</style>
