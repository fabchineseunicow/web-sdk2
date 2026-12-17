<script lang="ts" module>
	export type EmitterEventBonusFly = { type: 'bonusFly' };
</script>

<script lang="ts">
	import { SpriteSheet } from 'pixi-svelte';
	import { stateSoundDerived } from 'state-shared';
	import { desktopHudLayout } from 'utils-layout';
	import { waitForResolve } from 'utils-shared/wait';

	import { getContext } from '../game/context';
	import { stateGame } from '../game/stateGame.svelte';

	const CELL_W = 896;
	const CELL_H = 504;
	const FLY_AUDIO = 'assets/audio/sfx_cheese_fly.mp3';
	const FRAMES = 36;
	// The clip was authored against the 36 frames. Both play at that speed so
	// the smack still lands on the same frame.
	const SPEED = 1;
	const AUDIO_MS = 5064;
	// Frame 0's character height as a fraction of the cell. Matches the hover body.
	const FRAME0_FH = 0.673;
	// First row stays on the hovering cheese. The cell then covers the screen
	// so the rest of the sheet — the flight, the approach, and the smack — plays full size.
	const LAUNCH_FRAME = 5;
	const ARRIVE_FRAME = 12;

	const context = getContext();

	let playing = $state(false);
	let frame = $state(0);
	let frameMs = $state(AUDIO_MS / FRAMES / SPEED);
	let oncomplete = $state(() => {});
	let flyAudio: HTMLAudioElement | null = null;

	const stopFlyAudio = () => {
		if (!flyAudio) return;
		flyAudio.pause();
		flyAudio.currentTime = 0;
		flyAudio = null;
	};

	const armFlyAudio = () =>
		new Promise<void>((resolve) => {
			stopFlyAudio();
			const audio = new Audio(FLY_AUDIO);
			audio.preload = 'auto';
			audio.playbackRate = SPEED;
			audio.volume = Math.min(1, Math.max(0, stateSoundDerived.volumeSoundEffect()));
			flyAudio = audio;
			const armed = () => {
				if (Number.isFinite(audio.duration) && audio.duration > 0) {
					frameMs = (audio.duration * 1000) / FRAMES / SPEED;
				}
				resolve();
			};
			if (audio.readyState >= 1 && Number.isFinite(audio.duration)) armed();
			else {
				audio.addEventListener('loadedmetadata', armed, { once: true });
				audio.addEventListener('error', () => resolve(), { once: true });
			}
		});

	const finish = (stopAudio = false) => {
		if (!playing) return;
		playing = false;
		stateGame.bonusFlyPlaying = false;
		if (stopAudio) stopFlyAudio();
		const resolve = oncomplete;
		oncomplete = () => {};
		resolve();
	};

	context.eventEmitter.subscribeOnMount({
		bonusSkip: () => {
			if (playing) finish(true);
		},
		bonusFly: async () => {
			frame = 0;
			if (Array.isArray(context.stateApp.loadedAssets?.cheeseFly)) await armFlyAudio();
			stateGame.bonusFlyPlaying = true;
			playing = true;
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});

	$effect(() => {
		if (!playing) return;
		const start = performance.now();
		const ms = frameMs;
		const audio = flyAudio;
		if (audio?.paused) void audio.play().catch(() => {});
		let raf = 0;
		const tick = (now: number) => {
			frame = Math.min(FRAMES - 1, Math.floor((now - start) / ms));
			if (frame < FRAMES - 1) raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});

	const desktop = $derived(context.stateLayoutDerived.layoutType() === 'desktop');
	const canvasW = $derived(context.stateLayoutDerived.canvasSizes()?.width ?? 1920);
	const canvasH = $derived(context.stateLayoutDerived.canvasSizes()?.height ?? 1080);
	const hud = $derived(desktopHudLayout(canvasW, canvasH));
	const ready = $derived(Array.isArray(context.stateApp.loadedAssets?.cheeseFly));
	const characterH = $derived(hud.spinSize * 2);
	const cheeseX = $derived((hud.spinX - hud.spinSize / 2 + hud.sideX + hud.sideSize / 2) / 2);
	const cheeseY = $derived(hud.spinY - hud.sideOffset - hud.sideSize / 2 - 12);

	const place = $derived.by(() => {
		const aspect = CELL_W / CELL_H;
		const coverW = canvasW / canvasH > aspect ? canvasW : canvasH * aspect;
		const coverH = coverW / aspect;
		const body = desktop ? characterH : Math.min(canvasW, canvasH) * 0.28;
		const startH = body / FRAME0_FH;
		const startW = startH * aspect;
		const startX = desktop ? cheeseX : canvasW / 2;
		const startY = desktop ? cheeseY - body / 2 : canvasH / 2;
		const u = Math.min(1, Math.max(0, (frame - LAUNCH_FRAME) / (ARRIVE_FRAME - LAUNCH_FRAME)));
		const t = u * u * (3 - 2 * u);
		return {
			x: startX + (canvasW / 2 - startX) * t,
			y: startY + (canvasH / 2 - startY) * t,
			width: startW + (coverW - startW) * t,
			height: startH + (coverH - startH) * t,
		};
	});

	$effect(() => {
		if (playing && !ready) finish();
	});
</script>

{#if playing && ready}
	<SpriteSheet
		key="cheeseFly"
		anchor={0.5}
		x={place.x}
		y={place.y}
		width={place.width}
		height={place.height}
		animationSpeed={1000 / (frameMs * 60)}
		loop={false}
		play={true}
		eventMode="none"
		onComplete={() => finish()}
	/>
{/if}
