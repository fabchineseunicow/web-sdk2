<script lang="ts">
	import { FadeContainer } from 'components-pixi';
	import { SpriteSheet } from 'pixi-svelte';
	import { desktopHudLayout } from 'utils-layout';
	import { waitForResolve } from 'utils-shared/wait';

	import { getContext } from '../game/context';
	import { stateGame } from '../game/stateGame.svelte';

	const context = getContext();

	// Firing sheet, 6×6. Idle pose content is 365px, same on-screen height as the hover body.
	// Anchor sits the same distance under the flames as the hover, so the turn doesn't jump.
	const CELL_W = 896;
	const CELL_H = 430;
	const BODY_H = 365;
	const FOOT = 414;
	const FRAME_MS = 58;
	// Hover sheet is 6×6, cell 504×582. Tallest frame content is 468px; the lowest flame is at y 529.
	const HOVER_W = 504;
	const HOVER_H = 582;
	const HOVER_BODY = 468;
	const HOVER_LOW = 529;
	const HOVER_MS = 58;

	let show = $state(true);
	let oncomplete = $state(() => {});
	// Token whose firing animation has finished. Hover plays again until the next shot.
	let doneToken = $state(-1);

	context.eventEmitter.subscribeOnMount({
		uiShow: async () => {
			if (show === false) {
				show = true;
				await waitForResolve((resolve) => (oncomplete = resolve));
			}
		},
		uiHide: async () => {
			if (show === true) {
				show = false;
				await waitForResolve((resolve) => (oncomplete = resolve));
			}
		},
	});

	const desktop = $derived(context.stateLayoutDerived.layoutType() === 'desktop');
	const canvasW = $derived(context.stateLayoutDerived.canvasSizes()?.width ?? 1920);
	const canvasH = $derived(context.stateLayoutDerived.canvasSizes()?.height ?? 1080);
	const hud = $derived(desktopHudLayout(canvasW, canvasH));
	const characterH = $derived(hud.spinSize * 2);
	const cellH = $derived(characterH * (CELL_H / BODY_H));
	const cellW = $derived(cellH * (CELL_W / CELL_H));
	const hoverH = $derived(characterH * (HOVER_H / HOVER_BODY));
	const hoverW = $derived(hoverH * (HOVER_W / HOVER_H));
	const cheeseX = $derived((hud.spinX - hud.spinSize / 2 + hud.sideX + hud.sideSize / 2) / 2);
	const cheeseY = $derived(hud.spinY - hud.sideOffset - hud.sideSize / 2 - 12);
	const token = $derived(stateGame.cheeseMascotToken);
	const playing = $derived(token > 0 && token !== doneToken);

	$effect(() => {
		if (stateGame.cheeseMascotToken === 0) doneToken = -1;
	});
	const dropReady = $derived(Array.isArray(context.stateApp.loadedAssets?.cheeseDrop));
	const hoverReady = $derived(Array.isArray(context.stateApp.loadedAssets?.cheeseHover));
</script>

<FadeContainer persistent {show} {oncomplete}>
	{#if desktop && !stateGame.bonusFlyPlaying}
		{#if playing && dropReady}
			{#key stateGame.cheeseMascotToken}
				{@const shot = stateGame.cheeseMascotToken}
				<SpriteSheet
					key="cheeseDrop"
					anchor={{ x: 0.5, y: FOOT / CELL_H }}
					x={cheeseX}
					y={cheeseY}
					width={cellW}
					height={cellH}
					animationSpeed={1000 / (FRAME_MS * 60)}
					loop={false}
					play={true}
					eventMode="none"
					onComplete={() => (doneToken = shot)}
				/>
			{/key}
		{:else if hoverReady}
			<SpriteSheet
				key="cheeseHover"
				anchor={{ x: 0.5, y: HOVER_LOW / HOVER_H }}
				x={cheeseX}
				y={cheeseY}
				width={hoverW}
				height={hoverH}
				animationSpeed={1000 / (HOVER_MS * 60)}
				loop={true}
				play={true}
				eventMode="none"
			/>
		{/if}
	{/if}
</FadeContainer>
