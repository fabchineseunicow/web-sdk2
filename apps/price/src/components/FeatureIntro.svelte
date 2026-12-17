<script lang="ts">
	import { onMount } from 'svelte';
	import { devicePixelRatio } from 'svelte/reactivity/window';
	import { loadGridSheet, loaderSheetEdgeLimit } from 'pixi-svelte';
	import { base } from '$app/paths';

	type Props = {
		oncontinue: () => void;
	};

	const props: Props = $props();

	const LOGO_W = 872;
	const LOGO_H = 504;
	const LOGO_FRAMES = 36;
	const LOGO_COLS = 6;
	const FRAME_MS = 1000 / 12;

	let logoCanvas: HTMLCanvasElement;
	let continued = false;
	let frameW = $state(LOGO_W);
	let frameH = $state(LOGO_H);

	const dpr = $derived(devicePixelRatio.current || 1);
	const logoWidth = $derived(Math.min(frameW / dpr, 460));
	const logoHeight = $derived(logoWidth * (frameH / frameW));

	const continueOn = () => {
		if (continued) return;
		continued = true;
		props.oncontinue();
	};

	onMount(() => {
		let stopped = false;
		let raf = 0;
		let sheet: CanvasImageSource | null = null;
		let closeSheet = () => {};
		const draw = (frame: number) => {
			const ctx = logoCanvas?.getContext('2d');
			if (!ctx || !sheet) return;
			const col = frame % LOGO_COLS;
			const row = Math.floor(frame / LOGO_COLS);
			ctx.imageSmoothingEnabled = false;
			ctx.clearRect(0, 0, frameW, frameH);
			ctx.drawImage(
				sheet,
				col * frameW,
				row * frameH,
				frameW,
				frameH,
				0,
				0,
				frameW,
				frameH,
			);
		};
		const play = () => {
			const start = performance.now();
			const tick = (now: number) => {
				if (stopped) return;
				const frame = Math.floor((now - start) / FRAME_MS) % LOGO_FRAMES;
				draw(frame);
				raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		};
		void loadGridSheet(`${base}/assets/loader/goobrDrop.webp`, {
			columns: LOGO_COLS,
			rows: LOGO_FRAMES / LOGO_COLS,
			maxEdge: loaderSheetEdgeLimit(),
		}).then((fitted) => {
			if (stopped) {
				fitted.close();
				return;
			}
			sheet = fitted.source;
			closeSheet = fitted.close;
			frameW = fitted.frameWidth;
			frameH = fitted.frameHeight;
			if (logoCanvas) {
				logoCanvas.width = fitted.frameWidth;
				logoCanvas.height = fitted.frameHeight;
			}
			play();
		});

		const onKey = (event: KeyboardEvent) => {
			if (event.code === 'Space' || event.code === 'Enter') {
				event.preventDefault();
				continueOn();
			}
		};
		window.addEventListener('keydown', onKey);
		return () => {
			stopped = true;
			cancelAnimationFrame(raf);
			closeSheet();
			window.removeEventListener('keydown', onKey);
		};
	});
</script>

<div
	class="intro"
	style:--dpr={dpr}
	role="button"
	tabindex="0"
	onclick={continueOn}
	onkeydown={(event) => {
		if (event.key === 'Enter' || event.key === ' ') continueOn();
	}}
>
	<canvas
		bind:this={logoCanvas}
		width={frameW}
		height={frameH}
		style:width="{logoWidth}px"
		style:height="{logoHeight}px"
		aria-label="Goobr Drop"
	></canvas>

	<div class="cards">
		<article class="card">
			<div class="art">
				<img
					class="wild"
					src="{base}/assets/sprites/buyBonus/superWild50.png"
					alt=""
				/>
			</div>
			<h2 class="wild-title">WILD</h2>
			<p>EXPANDING WILD<br />WITH UP TO A 50X MULTIPLIER</p>
		</article>

		<article class="card">
			<div class="art">
				<div class="scatter-fan">
					<img class="scatter side left" src="{base}/assets/sprites/buyBonus/regularScatter.png" alt="" />
					<img class="scatter side right" src="{base}/assets/sprites/buyBonus/regularScatter.png" alt="" />
					<img class="scatter mid" src="{base}/assets/sprites/buyBonus/regularScatter.png" alt="" />
				</div>
			</div>
			<h2 class="bonus-title">BONUS</h2>
			<p>LAND 5 SCATTERS<br />TO TRIGGER THE HIDDEN<br />FREE SPINS</p>
		</article>

		<article class="card">
			<div class="art">
				<img class="max" src="{base}/assets/sprites/multiplier/multMax.webp" alt="" />
			</div>
			<h2 class="max-title">MAX WIN</h2>
			<p>20,000X MAX WIN</p>
		</article>
	</div>

	<div class="continue">CLICK TO CONTINUE</div>
</div>

<style>
	.intro {
		position: fixed;
		inset: 0;
		z-index: 1000;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 28px;
		padding: 24px 16px 32px;
		background: #000;
		cursor: pointer;
		font-family: proxima-nova, sans-serif;
		box-sizing: border-box;
	}

	.cards {
		display: flex;
		align-items: stretch;
		justify-content: center;
		gap: 22px;
		width: min(920px, 100%);
	}

	.card {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 14px 12px 18px;
		background: #07080d;
		border: 3px solid #ff4fd8;
		border-radius: 10px;
		box-shadow:
			0 0 0 1px #7af6ff,
			0 0 28px rgba(255, 47, 134, 0.35);
	}

	.art {
		position: relative;
		width: 100%;
		height: 168px;
		overflow: hidden;
	}

	.wild {
		display: block;
		height: min(92%, calc(310px / var(--dpr)));
		width: auto;
		max-width: calc(124px / var(--dpr));
		margin: 0 auto;
		object-fit: contain;
	}

	.max {
		display: block;
		max-width: min(86%, calc(356px / var(--dpr)));
		max-height: min(78%, calc(237px / var(--dpr)));
		width: auto;
		height: auto;
		margin: 18px auto 0;
		object-fit: contain;
	}

	.scatter-fan {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.scatter {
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
		max-height: calc(215px / var(--dpr));
		transform: translateX(-50%);
		z-index: 2;
	}

	.scatter.side {
		height: 50%;
		max-height: calc(215px / var(--dpr));
		z-index: 1;
	}

	.scatter.left {
		transform: translateX(-110%) rotate(-14deg);
	}

	.scatter.right {
		transform: translateX(10%) rotate(14deg);
	}

	h2 {
		margin: 8px 0 8px;
		font-size: 26px;
		font-weight: 800;
		letter-spacing: 0.12em;
		line-height: 1;
	}

	.wild-title {
		color: #7af6ff;
	}

	.bonus-title {
		color: #ff4fd8;
	}

	.max-title {
		color: #ffd36a;
	}

	p {
		margin: 0;
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 0.08em;
		line-height: 1.4;
		text-align: center;
		color: #f4f4f6;
	}

	.continue {
		margin-top: 8px;
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 0.28em;
		color: #ececee;
	}
</style>
