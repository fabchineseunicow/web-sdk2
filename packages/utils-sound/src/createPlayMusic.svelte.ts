import type { Howl } from 'howler';

import type { PlayOptions, GetSound, GetSoundMap } from './types';

type Sprite = [number, number] | [number, number, boolean];

export function createPlayMusic<TSoundName extends string>(options: {
	howl: Howl;
	sprite: Record<string, Sprite>;
	newSound: (value: TSoundName) => GetSound<TSoundName>;
	getSoundMap: () => GetSoundMap<TSoundName>;
	initSoundVolume: (soundName: TSoundName) => void;
}) {
	type Sound = GetSound<TSoundName>;

	const spriteOf = (soundName: TSoundName) => options.sprite[soundName];

	// A sprite flagged to loop in the audiosprite keeps Howler's own loop.
	// One without that flag must stop at its end. Resuming Howler's id plays
	// past that end into whatever audio follows in the file.
	const stopsAtSpriteEnd = (soundName: TSoundName) => {
		const sprite = spriteOf(soundName);
		return !!sprite && !sprite[2];
	};

	const pauseAllMusic = () => {
		(Object.values(options.getSoundMap()) as Sound[]).forEach((existingSound) => {
			options.howl.pause(existingSound.soundId);
			options.getSoundMap()[existingSound.soundName] = {
				...existingSound,
				soundState: 'paused',
			};
		});
	};

	const playSprite = (sound: Sound, offsetSeconds = 0) => {
		const soundId = options.howl.play(sound.soundName);
		const sprite = spriteOf(sound.soundName);
		if (sprite && offsetSeconds > 0.05) {
			options.howl.seek(sprite[0] / 1000 + offsetSeconds, soundId);
		}
		options.getSoundMap()[sound.soundName] = {
			...sound,
			soundId,
			soundState: 'playing',
		};
		options.initSoundVolume(sound.soundName);
		return soundId;
	};

	const restartIfOutsideSprite = (sound: Sound) => {
		if (sound.soundState !== 'playing' || !stopsAtSpriteEnd(sound.soundName)) return;
		const sprite = spriteOf(sound.soundName);
		if (!sprite || !options.howl.playing(sound.soundId)) return;
		const start = sprite[0] / 1000;
		const end = start + sprite[1] / 1000;
		const pos = options.howl.seek(sound.soundId);
		if (typeof pos !== 'number') return;
		if (pos >= end - 0.05) {
			options.howl.stop(sound.soundId);
			playSprite(sound);
		}
	};

	options.howl.on('end', (id: number) => {
		const sound = (Object.values(options.getSoundMap()) as Sound[]).find(
			(entry) => entry.soundId === id,
		);
		if (!sound || sound.soundState !== 'playing' || !stopsAtSpriteEnd(sound.soundName)) return;
		options.howl.stop(id);
		playSprite(sound);
	});

	const guard = setInterval(() => {
		if (options.howl.state() === 'unloaded') {
			clearInterval(guard);
			return;
		}
		(Object.values(options.getSoundMap()) as Sound[]).forEach(restartIfOutsideSprite);
	}, 100);

	const newMusic = (sound: Sound) => {
		pauseAllMusic();
		playSprite(sound);
	};

	const resumeMusic = (sound: Sound) => {
		pauseAllMusic();
		if (!stopsAtSpriteEnd(sound.soundName)) {
			options.howl.play(sound.soundId);
			options.getSoundMap()[sound.soundName] = {
				...sound,
				soundState: 'playing',
			};
			return;
		}
		const sprite = spriteOf(sound.soundName)!;
		const start = sprite[0] / 1000;
		const length = sprite[1] / 1000;
		const pos = options.howl.seek(sound.soundId);
		const elapsed = typeof pos === 'number' ? pos - start : 0;
		const offset = length > 0 ? ((elapsed % length) + length) % length : 0;
		options.howl.stop(sound.soundId);
		playSprite(sound, offset);
	};

	const soundPlayMap = {
		new: (sound: Sound) => newMusic(sound),
		paused: (sound: Sound) => resumeMusic(sound),
		playing: (_: Sound) => {
			// Do nothing
		},
	};

	const play = (playOptions: PlayOptions<TSoundName>) => {
		const existingSound = options.getSoundMap()[playOptions.name];
		const sound = existingSound ?? options.newSound(playOptions.name);
		soundPlayMap[sound.soundState](sound);
	};

	return {
		play,
	};
}
