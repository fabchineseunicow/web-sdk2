<script lang="ts">
	import type { Snippet } from 'svelte';

	import { getContextApp } from '../context.svelte';
	import { getProcessed, loadRawAsset } from '../assetLoad';
	import { textureEdgeLimit } from '../device';
	import type { LoadedAssets } from '../types';

	type Props = { children: Snippet };

	const props: Props = $props();
	const context = getContextApp();

	let preLoaded = $state(false);

	const assetNameList = $derived(
		context.stateApp.assets
			? Object.keys(context.stateApp.assets).filter(
					(key) => Boolean(context.stateApp.assets?.[key].preload) === false,
				)
			: [],
	);

	const preAssetNameList = $derived(
		context.stateApp.assets
			? Object.keys(context.stateApp.assets).filter(
					(key) => context.stateApp.assets?.[key].preload === true,
				)
			: [],
	);

	const loadAssets = async (nameList: string[], trackProgress = false) => {
		let finished = 0;
		const loadedAssetsArray: (LoadedAssets | undefined)[] = [];
		const maxEdge = textureEdgeLimit();
		// Phones decode one sheet at a time. Parallel decodes of the large symbol sheets
		// are what kills the Safari tab on an iPhone 12.
		const concurrency = maxEdge ? 1 : nameList.length;

		const loadOne = async (index: number) => {
			const key = nameList[index];
			try {
				const { type, src } = context.stateApp.assets![key];
				const rawAsset = await loadRawAsset({ type, src, maxEdge });
				loadedAssetsArray[index] = getProcessed({ key, rawAsset, type, src });
			} catch (error) {
				console.error(error);
			} finally {
				if (trackProgress && nameList.length > 0) {
					finished += 1;
					context.stateApp.loadingProgress = (finished / nameList.length) * 100;
				}
			}
		};

		let next = 0;
		const workers = Array.from({ length: Math.min(concurrency, nameList.length) }, async () => {
			while (next < nameList.length) {
				const index = next;
				next += 1;
				await loadOne(index);
			}
		});
		await Promise.all(workers);

		return loadedAssetsArray.reduce(
			(acc, cur) => ({
				...acc,
				...cur,
			}),
			{} as LoadedAssets,
		);
	};

	$effect(() => {
		if (!preLoaded) {
			(async () => {
				if (preAssetNameList.length > 0) {
					const preLoadedAssets = await loadAssets(preAssetNameList);
					if (preLoadedAssets) context.stateApp.loadedAssets = preLoadedAssets;
				}
				preLoaded = true;
			})();
		}
	});

	$effect(() => {
		if (!context.stateApp.loaded && preLoaded) {
			(async () => {
				if (assetNameList.length > 0) {
					const postLoadedAssets = await loadAssets(assetNameList, true);
					if (postLoadedAssets)
						context.stateApp.loadedAssets = {
							...context.stateApp.loadedAssets,
							...postLoadedAssets,
						};
				}
				context.stateApp.loadingProgress = 100;
				context.stateApp.loaded = true;
			})();
		}
	});
</script>

{#if preLoaded}
	{@render props.children()}
{/if}
