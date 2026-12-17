<script lang="ts">
    import { Container, Graphics } from 'pixi-svelte';
    import * as PIXI from 'pixi.js';

    // We take width/height as props so it matches the Layout bar size
    let { width, height } = $props<{ width: number, height: number }>();

    const IMAGE_PATH = 'assets/spines/slotpill/slotpill.webp';
    let texture = $state<PIXI.Texture | null>(null);

    $effect(() => {
        PIXI.Assets.load(IMAGE_PATH).then((tex) => {
            texture = tex;
        }).catch(err => console.error("Slotpill PNG load failed:", err));
    });
</script>

<Container>
    {#if texture}
        <Graphics
            draw={(g) => {
                g.clear();
                // We use 0xffffff (white) so the image renders its original colors
                // without any neon tinting interference
                g.texture(
                    texture,
                    0xffffff,
                    0,
                    0,
                    width,
                    height
                );
            }}
        />
    {/if}
</Container>