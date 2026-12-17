<script lang="ts" module>
	import * as PIXI from 'pixi.js';

	import type { OverwriteCursor } from '../types';

	export type Props = OverwriteCursor<PIXI.AnimatedSpriteOptions> & {
		animationSpeed?: PIXI.AnimatedSprite['animationSpeed'];
		loop?: PIXI.AnimatedSprite['loop'];
		play?: boolean;
	};
</script>

<script lang="ts">
	import { propsSyncEffect } from '../utils.svelte';
	import { getContextParent } from '../context.svelte';

	const props: Props = $props();

	const parentContext = getContextParent();
	const animatedSprite = new PIXI.AnimatedSprite(props.textures ?? []);

	// Assigning `textures` always calls gotoAndStop(0). Syncing it on every prop
	// change freezes the sprite on frame 0, so only replace the frames when the
	// array itself changes.
	propsSyncEffect({ props, target: animatedSprite, ignore: ['play', 'onComplete', 'textures'] });

	$effect(() => {
		const next = props.textures ?? [];
		if (animatedSprite.textures === next) return;
		animatedSprite.textures = next;
		if (props.play) animatedSprite.gotoAndPlay(0);
	});

	$effect(() => {
		animatedSprite.onComplete = props.onComplete ?? undefined;
	});

	$effect(() => {
		if (props.play) {
			animatedSprite.gotoAndPlay(0);
		} else {
			animatedSprite.gotoAndStop(0);
		}
	});

	parentContext.addToParent(animatedSprite);
</script>
