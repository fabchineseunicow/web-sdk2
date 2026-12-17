<script lang="ts">
    import { onMount } from 'svelte';
    import { devicePixelRatio } from 'svelte/reactivity/window';
    import { Rectangle, loadGridSheet, loaderSheetEdgeLimit } from 'pixi-svelte';
    import { FadeContainer } from 'components-pixi';
    import { base } from '$app/paths';

    import { stateSoundDerived, stateUrlDerived } from 'state-shared';
    import { getContext } from '../game/context';
    import FeatureIntro from './FeatureIntro.svelte';
    import TransitionAnimation from './TransitionAnimation.svelte';

    type Props = {
       onloaded: () => void;
    };

    const props: Props = $props();
    const context = getContext();

    let loadingType = $state<'start' | 'features' | 'transition'>('start');

    // Source frames are 896×472 and drawn 1:1. On a phone the sheet is resampled
    // once so it stays under Safari's texture limit, and the canvas matches that size.
    const LOGO_W = 896;
    const LOGO_H = 472;
    const LOGO_FRAMES = 36;
    const LOGO_COLS = 6;
    const LOGO_AUDIO_MS = 3048;
    const BAR_W = 342;
    const BAR_H = 54;
    const BAR_COLS = 6;
    const BAR_LAST = 35;
    const BAR_GAP = 40;

    let frameW = $state(LOGO_W);
    let frameH = $state(LOGO_H);
    const logoWidth = $derived.by(() => {
        const dpr = devicePixelRatio.current || 1;
        const canvas = context.stateLayoutDerived.canvasSizes();
        const nativeW = frameW / dpr;
        const nativeH = frameH / dpr;
        const barCss = BAR_H / dpr;
        const maxW = canvas.width * 0.92;
        const maxH = Math.max(nativeH * 0.4, canvas.height - barCss - BAR_GAP - 32);
        const fit = Math.min(1, maxW / nativeW, maxH / nativeH);
        return nativeW * fit;
    });
    const logoHeight = $derived(logoWidth * (frameH / frameW));
    const barWidth = $derived(BAR_W / (devicePixelRatio.current || 1));
    const barHeight = $derived(BAR_H / (devicePixelRatio.current || 1));
    let logoCanvas = $state<HTMLCanvasElement>();
    let barCanvas = $state<HTMLCanvasElement>();
    let barImage = $state<HTMLImageElement | null>(null);
    let logoFinished = $state(false);
    let logoAudio: HTMLAudioElement | null = null;

    onMount(() => {
        let stopped = false;
        let raf = 0;
        const audio = new Audio(`${base}/assets/audio/goobrStudios.mp3`);
        audio.preload = 'auto';
        audio.volume = Math.min(1, Math.max(0, stateSoundDerived.volumeSoundEffect()));
        logoAudio = audio;
        let sheet: CanvasImageSource | null = null;
        let closeSheet = () => {};

        const ready = Promise.all([
            loadGridSheet(`${base}/assets/loader/goobrStudios.webp`, {
                columns: LOGO_COLS,
                rows: LOGO_FRAMES / LOGO_COLS,
                maxEdge: loaderSheetEdgeLimit(),
            }).then((fitted) => {
                sheet = fitted.source;
                closeSheet = fitted.close;
                frameW = fitted.frameWidth;
                frameH = fitted.frameHeight;
                if (logoCanvas) {
                    logoCanvas.width = fitted.frameWidth;
                    logoCanvas.height = fitted.frameHeight;
                }
            }),
            new Promise<void>((resolve) => {
                if (audio.readyState >= 1) resolve();
                else {
                    audio.addEventListener('loadedmetadata', () => resolve(), { once: true });
                    audio.addEventListener('error', () => resolve(), { once: true });
                }
            }),
        ]);

        const frameMs = () =>
            Number.isFinite(audio.duration) && audio.duration > 0
                ? (audio.duration * 1000) / LOGO_FRAMES
                : LOGO_AUDIO_MS / LOGO_FRAMES;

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
            const ms = frameMs();
            const total = ms * LOGO_FRAMES;
            void audio.play().catch(() => {});
            const tick = (now: number) => {
                if (stopped) return;
                const elapsed = now - start;
                const frame = Math.min(LOGO_FRAMES - 1, Math.floor(elapsed / ms));
                draw(frame);
                if (elapsed < total) raf = requestAnimationFrame(tick);
                else logoFinished = true;
            };
            raf = requestAnimationFrame(tick);
        };

        void ready.then(() => {
            if (stopped) return;
            draw(0);
            play();
        });

        const bar = new Image();
        bar.src = `${base}/assets/sprites/progressBar/progressBar.webp`;
        bar.onload = () => {
            barImage = bar;
        };

        const unlock = () => {
            if (audio.paused && audio.currentTime === 0) void audio.play().catch(() => {});
        };
        window.addEventListener('pointerdown', unlock);

        return () => {
            stopped = true;
            cancelAnimationFrame(raf);
            audio.pause();
            logoAudio = null;
            closeSheet();
            window.removeEventListener('pointerdown', unlock);
        };
    });

    const barFrame = $derived.by(() => {
        const progress = context.stateApp.loaded ? 100 : context.stateApp.loadingProgress;
        return Math.round((progress / 100) * BAR_LAST);
    });
    $effect(() => {
        const sheet = barImage;
        const canvas = barCanvas;
        const frame = barFrame;
        if (!sheet?.naturalWidth || !canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const col = frame % BAR_COLS;
        const row = Math.floor(frame / BAR_COLS);
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, BAR_W, BAR_H);
        ctx.drawImage(sheet, col * BAR_W, row * BAR_H, BAR_W, BAR_H, 0, 0, BAR_W, BAR_H);
    });

    $effect(() => {
        if (loadingType !== 'start') logoAudio?.pause();
    });

    $effect(() => {
        if (loadingType !== 'start' || !context.stateApp.loaded || !logoFinished) return;
        loadingType = 'features';
    });

    $effect(() => {
        if (
            stateUrlDerived.replay() &&
            context.stateApp.loaded &&
            context.stateLayout.showLoadingScreen
        ) {
            props.onloaded();
        }
    });
</script>

<style>
    .loader-stack {
        position: fixed;
        inset: 0;
        z-index: 999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 40px;
        pointer-events: none;
    }
</style>

<Rectangle
    {...context.stateLayoutDerived.canvasSizes()}
    backgroundColor={0x000000}
/>

{#if loadingType === 'start'}
    <div class="loader-stack" style:gap="{BAR_GAP}px">
        <canvas
            bind:this={logoCanvas}
            width={frameW}
            height={frameH}
            style:width="{logoWidth}px"
            style:height="{logoHeight}px"
            aria-label="Goobr Studios"
        ></canvas>
        <canvas
            bind:this={barCanvas}
            width={BAR_W}
            height={BAR_H}
            style:width="{barWidth}px"
            style:height="{barHeight}px"
            aria-label="Loading"
        ></canvas>
    </div>
{/if}

{#if loadingType === 'features'}
    <FeatureIntro oncontinue={() => (loadingType = 'transition')} />
{/if}

<FadeContainer show={loadingType === 'transition'}>
    <TransitionAnimation oncomplete={props.onloaded} />
</FadeContainer>
