<script lang="ts">
    import { onMount } from 'svelte';

    type Props = { embedded?: boolean };

    const { embedded = false }: Props = $props();

    let spriteData = $state<any>(null);
    let isReady = $state(false);
    let innerWidth = $state(0);
    let innerHeight = $state(0);

    const isPortrait = $derived(innerHeight > innerWidth);
    const uiScale = $derived(isPortrait ? Math.min(innerWidth / 320, 1.6) : 1);

    const JSON_URL = './assets/sprites/symbolsStatic/symbolsStatic.json';
    const WEBP_URL = './assets/sprites/symbolsStatic/symbolsStatic.webp';

    const premiumPay = [
        { id: 'w.png', v5: '20.00', v4: '10.00', v3: '5.00' },
        { id: 'h1.webp', v5: '20.00', v4: '10.00', v3: '5.00' },
        { id: 'h2.webp', v5: '15.00', v4: '5.00', v3: '3.00' },
        { id: 'h3.webp', v5: '10.00', v4: '3.00', v3: '2.00' },
        { id: 'h4.webp', v5: '8.00', v4: '2.00', v3: '1.00' },
    ];

    const regularPay = [
        { id: 'l1.webp', v5: '5.00', v4: '1.00', v3: '0.50' },
        { id: 'l2.webp', v5: '3.00', v4: '0.70', v3: '0.30' },
        { id: 'l3.webp', v5: '3.00', v4: '0.70', v3: '0.30' },
        { id: 'l4.webp', v5: '2.00', v4: '0.50', v3: '0.20' },
        { id: 'l5.webp', fallback: 'h5.webp', v5: '2.00', v4: '0.50', v3: '0.20' },
    ];

    const specials = [
        { id: 's.png', name: 'SCATTER', desc: 'Triggers Free Spins' },
        { id: 'm3_10x.png', name: 'MULTIPLIER', desc: 'Up to 50x Multiplier' },
    ];

    const paylines = [
        [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4],
        [0, 1, 0, 1, 0], [1, 2, 1, 2, 1], [2, 3, 2, 3, 2], [3, 4, 3, 4, 3], [1, 0, 1, 0, 1],
        [2, 1, 2, 1, 2], [3, 2, 3, 2, 3], [4, 3, 4, 3, 4], [0, 1, 2, 3, 4], [4, 3, 2, 1, 0],
    ];

    onMount(async () => {
        try {
            const response = await fetch(JSON_URL);
            spriteData = await response.json();
            isReady = true;
        } catch (e) {
            console.error('Sprite Load Fail:', e);
        }
    });

    function frameId(entry: { id: string; fallback?: string }) {
        if (spriteData?.frames?.[entry.id]) return entry.id;
        if (entry.fallback && spriteData?.frames?.[entry.fallback]) return entry.fallback;
        return entry.id;
    }

    function getSpriteStyle(id: string) {
        if (!isReady || !spriteData?.frames[id]) return 'background: #222;';
        const data = spriteData.frames[id];
        const { x, y, w, h } = data.frame;
        const { x: offX, y: offY } = data.spriteSourceSize;
        const rotated = data.rotated;
        const baseIconSize = isPortrait ? 45 : 60;
        const targetSize = baseIconSize * uiScale;
        const sourceSize = data.sourceSize.w || 200;
        const scale = targetSize / sourceSize;

        let style = `background-image: url("${WEBP_URL}"); `;
        style += `background-position: -${x * scale}px -${y * scale}px; `;
        style += `background-size: ${spriteData.meta.size.w * scale}px ${spriteData.meta.size.h * scale}px; `;
        style += `width: ${w * scale}px; height: ${h * scale}px; `;

        if (rotated) {
            style += `transform: translate(${offY * scale}px, ${offX * scale + w * scale}px) rotate(-90deg);`;
        } else {
            style += `transform: translate(${offX * scale}px, ${offY * scale}px);`;
        }
        return style;
    }
</script>

<svelte:window bind:innerWidth bind:innerHeight />

<div class="paytable-content" class:flush={embedded} style="--ui-scale: {uiScale};">
    <h1 class="main-title">WIN TABLE</h1>
    <p class="intro">Win Values are shown as a multiple of the selected play amount. Wins from left to right on a winline.</p>

    <div class="section-label">PREMIUM SYMBOLS</div>
    <div class="responsive-grid">
        {#each premiumPay as s}
            <div class="symbol-card premium">
                <div class="icon-wrap" style="width: {(isPortrait ? 45 : 60) * uiScale}px; height: {(isPortrait ? 45 : 60) * uiScale}px;">
                    <div class="sprite" style={getSpriteStyle(s.id)}></div>
                </div>
                <div class="values-area">
                    <div class="v-row"><span class="cnt">5&times;</span><span class="val cyan">{s.v5}</span></div>
                    <div class="v-row"><span class="cnt">4&times;</span><span class="val cyan">{s.v4}</span></div>
                    <div class="v-row"><span class="cnt">3&times;</span><span class="val cyan">{s.v3}</span></div>
                </div>
            </div>
        {/each}
    </div>

    <div class="section-label">REGULAR SYMBOLS</div>
    <div class="responsive-grid">
        {#each regularPay as s}
            <div class="symbol-card">
                <div class="icon-wrap" style="width: {(isPortrait ? 45 : 60) * uiScale}px; height: {(isPortrait ? 45 : 60) * uiScale}px;">
                    <div class="sprite" style={getSpriteStyle(frameId(s))}></div>
                </div>
                <div class="values-area">
                    <div class="v-row"><span class="cnt">5&times;</span><span class="val">{s.v5}</span></div>
                    <div class="v-row"><span class="cnt">4&times;</span><span class="val">{s.v4}</span></div>
                    <div class="v-row"><span class="cnt">3&times;</span><span class="val">{s.v3}</span></div>
                </div>
            </div>
        {/each}
    </div>

    <div class="section-label">SPECIALS</div>
    <div class="responsive-grid">
        {#each specials as s}
            <div class="symbol-card special">
                <div class="icon-wrap" style="width: {(isPortrait ? 45 : 60) * uiScale}px; height: {(isPortrait ? 45 : 60) * uiScale}px;">
                    <div class="sprite" style={getSpriteStyle(s.id)}></div>
                </div>
                <div class="special-info">
                    <span class="name">{s.name}</span>
                    <p class="desc">{s.desc}</p>
                </div>
            </div>
        {/each}
    </div>

    <div class="section-label">15 WINLINES</div>
    <p class="intro">Each line pays from the leftmost reel. A symbol must land on every marked row of that line.</p>
    <div class="lines-grid">
        {#each paylines as line, i}
            <div class="line-box">
                <div class="mini-grid">
                    {#each Array(25) as _, idx}
                        <div class="dot" class:on={line[idx % 5] === Math.floor(idx / 5)}></div>
                    {/each}
                </div>
                <span class="line-number">LINE {i + 1}</span>
            </div>
        {/each}
    </div>
</div>

<style lang="scss">
    $cyan: #00ffff;
    $pink: #ff00ff;

    .paytable-content {
        padding: 3em 1.5em;
        width: 100%;
        box-sizing: border-box;
        text-align: left;
        color: #fff;
        font-size: calc(14px * var(--ui-scale));

        &.flush {
            padding: 0 0 1.5em;
        }
    }

    .responsive-grid {
        display: grid;
        gap: 1em;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    }

    .symbol-card {
        background: rgba(255, 255, 255, 0.03);
        padding: 1.2em;
        border-radius: 12px;
        display: flex;
        align-items: center;
        gap: 1.2em;
        border: 1px solid rgba(255, 255, 255, 0.05);
        min-width: 0;
        width: 100%;
        box-sizing: border-box;
        &.premium { border-left: 3px solid $pink; }
    }

    .lines-grid {
        display: grid;
        gap: 0.8em;
        grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    }

    .main-title {
        color: $cyan;
        text-align: center;
        margin: 0 0 0.4em;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        font-size: 2.2em;
    }

    .intro {
        margin: 0 0 0.5em;
        text-align: center;
        opacity: 0.75;
        line-height: 1.5;
    }

    .section-label {
        color: $cyan;
        font-size: 1.1em;
        font-weight: 900;
        margin: 2em 0 1em;
        border-bottom: 1px solid rgba($cyan, 0.2);
        padding-bottom: 0.5em;
    }

    .v-row {
        display: flex;
        gap: 0.8em;
        font-size: 0.9em;
        .cnt { color: rgba(255, 255, 255, 0.3); }
        .val { font-weight: 800; &.cyan { color: $cyan; } }
    }

    .special-info {
        .name { color: $pink; font-weight: 900; font-size: 1.1em; }
        .desc { font-size: 0.85em; opacity: 0.5; margin: 2px 0 0; }
    }

    .line-box {
        background: rgba(255, 255, 255, 0.02);
        padding: 0.8em;
        border-radius: 8px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.4em;
    }

    .mini-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 2px;
        .dot {
            width: 5px;
            height: 5px;
            background: #222;
            border-radius: 50%;
            &.on { background: $cyan; box-shadow: 0 0 4px $cyan; }
        }
    }

    .line-number { font-size: 0.6em; opacity: 0.3; font-weight: bold; }
    .icon-wrap { position: relative; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .sprite { position: absolute; transform-origin: 0 0; }
</style>
