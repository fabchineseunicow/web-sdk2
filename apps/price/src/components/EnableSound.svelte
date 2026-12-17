<script lang="ts">
	import { onMount } from 'svelte';

	import type { LoadedAudio } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { sound, type SoundName } from '../game/sound';

	const context = getContext();

	onMount(() => {
		const loadedAudio = $state.snapshot(
			context.stateApp.loadedAssets['sound'],
		) as LoadedAudio<SoundName>;
		// Music sprites must end on their own slice. A loop flag makes Howler
		// keep going through the rest of the file, which is the old soundtrack.
		for (const name of Object.keys(loadedAudio?.sprite ?? {})) {
			const sprite = loadedAudio.sprite[name as SoundName];
			if (name.startsWith('bgm_') && sprite) loadedAudio.sprite[name as SoundName] = [sprite[0], sprite[1]];
		}
		// bgm_freespin is the old soundtrack at the start of the file. Keep the
		// name, but point it at the silent gap so nothing can play that music.
		if (loadedAudio?.sprite?.bgm_freespin) loadedAudio.sprite.bgm_freespin = [204000, 10];
		const { destroy } = sound.load(loadedAudio);

		return () => {
			// Equivalent to onDestroy(); Leave this comment for searching.
			destroy();
		};
	});

	sound.enableEffect();
	sound.volumeEffect();
</script>
