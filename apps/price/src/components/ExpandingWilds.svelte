<script lang="ts" module>
    import type { Position } from '../game/types';

    type ExpandingWildData = { reel: number; row: number; mult: number };

    export type EmitterEventExpandingWilds =
       | { type: 'expandingWildsShow' }
       | { type: 'expandingWildsHide' }
       | { type: 'expandingWildsClear' }
       | { type: 'expandingWildsSpinStart' }
       | { type: 'expandingWildsNew'; wilds: ExpandingWildData[] }
       | { type: 'expandingWildsUpdate'; wilds: ExpandingWildData[] }
       | { type: 'expandingWildsWin'; positions: Position[] };
</script>

<script lang="ts">
    import _ from 'lodash';
    import { onDestroy } from 'svelte';
    import { Tween } from 'svelte/motion';
	import { BitmapText, Container, Sprite } from 'pixi-svelte';
    import { OnPressFullScreen } from 'components-layout';
    import { OnHotkey } from 'components-shared';
    import { stateBet } from 'state-shared';

    import ExpandingWild from './ExpandingWild.svelte';
    import BoardContainer from './BoardContainer.svelte';
    import { registerExpandingWildSkip, stateGame } from '../game/stateGame.svelte';
    import { SYMBOL_SIZE, SYMBOL_PITCH_Y, SYMBOL_ROW_GAP } from '../game/constants';
    import { getSymbolX } from '../game/utils';
    import { getContext } from '../game/context';

    // Toast laser is frame 16 of the 58ms drop sheet. The drop sound sprite is only the laser.
    const WILD_DROP_LASER_MS = 16 * 58;
    // Neon 2x is 334×223. Lettering matches the 4x height. 1:1 at max desktop reel scale and dpr 2.
    // Between the second and third visible rows. The column's local origin is the top of row 1.
    const mult2xPixelsPerWorld = (900 / (835 * (530 / 521))) * 2;
    const MULT_BAKE = {
       2: { key: 'mult2x', w: 334, h: 223 },
       3: { key: 'mult3x', w: 338, h: 225 },
       4: { key: 'mult4x', w: 336, h: 224 },
       5: { key: 'mult5x', w: 330, h: 220 },
       10: { key: 'mult10x', w: 371, h: 247 },
       20: { key: 'mult20x', w: 407, h: 271 },
       50: { key: 'mult50x', w: 362, h: 241 },
    } as const;
    const multBadge = (mult: number) => {
       const bake = MULT_BAKE[mult as keyof typeof MULT_BAKE];
       if (!bake) return null;
       return {
          key: bake.key,
          width: bake.w / mult2xPixelsPerWorld,
          height: bake.h / mult2xPixelsPerWorld,
       };
    };
    const MULT_MAX_WIDTH = 356 / mult2xPixelsPerWorld;
    const MULT_MAX_HEIGHT = 237 / mult2xPixelsPerWorld;
    const MULT_2X_Y = SYMBOL_SIZE * 0.5 + 1.5 * SYMBOL_PITCH_Y;

    const context = getContext();
    const showMaxLabel = $derived(
       stateBet.activeBetModeKey.toLowerCase() === 'fuspins' && !stateGame.multiplierPreview,
    );

    const EXPANDING_WILD_MAP = {
       expand: 'wild_expand',
       expandedIdle: 'wild_loop',
       expandedWin: 'wild_reveal',
    } as const;

    let show = $state(false);
    let activeWilds = $state<any[]>([]);
    let pendingUpdates = new Map<number, number>();
    // Reels that already played cheese + intro since the reels started spinning.
    // A later event in the same spin only changes the multiplier.
    const playedThisSpin = new Set<number>();
    let spinningSnapshot = new Set<number>();
    let expandAborted = false;
    let expandPlaying = $state(false);
    let skipRequested = false;
    let lastExpandSkipAt = 0;
    let abortDelay: (() => void) | null = null;
    // Bumped when a new spin starts so a sequence still awaiting a sprite cannot
    // add columns onto the reels that are now spinning.
    let spinGeneration = 0;
    // Intro is 18 frames at 74ms. The wait below resolves as soon as the sprite
    // finishes; this only unblocks a sprite that never reports completion.
    const INTRO_TIMEOUT_MS = 18 * 74 + 600;

    const showExpanded = (wild: { reel: number; row: number; mult: number }) => {
       const expandingWild = {
          wild,
          state: 'expandedIdle' as const,
          multiplierScale: new Tween(1),
          oncomplete: null as (() => void) | null,
       };
       stateGame.expandingWilds = [
          ...stateGame.expandingWilds.filter((existing) => existing.wild.reel !== wild.reel),
          expandingWild,
       ];
       activeWilds = [
          ...activeWilds.filter((existing) => existing.wild.reel !== wild.reel),
          expandingWild,
       ];
    };

    const finishWild = (expandingWild: {
       state: string;
       oncomplete: (() => void) | null;
    }) => {
       if (expandingWild.state === 'expand' || expandingWild.state === 'expandedWin') {
          expandingWild.state = 'expandedIdle';
       }
       const done = expandingWild.oncomplete;
       expandingWild.oncomplete = null;
       done?.();
    };

    // The scale tween is visual only. A second set() aborts the first promise
    // without resolving it, which used to freeze the rest of the spin.
    const pulseMultiplier = (wild: { reel: number; row: number; mult: number }) => {
       let target = stateGame.expandingWilds.find((existing) => existing.wild.reel === wild.reel);
       if (!target) {
          showExpanded(wild);
          show = true;
          target = stateGame.expandingWilds.find((existing) => existing.wild.reel === wild.reel);
       }
       if (!target) return;
       target.wild = { ...target.wild, mult: wild.mult };
       const scale = target.multiplierScale;
       void scale.set(1.5, { duration: 300 }).then(() => {
          if (target.multiplierScale !== scale) return;
          void scale.set(1, { duration: 200 });
       });
    };

    /** Finish the reel in progress and let the next one start. */
    const skipCurrentExpand = () => {
       if (!expandPlaying) return false;
       const now = performance.now();
       if (now - lastExpandSkipAt < 80) return true;
       lastExpandSkipAt = now;
       skipRequested = true;
       abortDelay?.();
       const current = activeWilds.find((expandingWild) => expandingWild.state === 'expand');
       if (current) finishWild(current);
       return true;
    };

    onDestroy(registerExpandingWildSkip(skipCurrentExpand));

    const delay = (ms: number) =>
       new Promise<void>((resolve) => {
          if (expandAborted) {
             resolve();
             return;
          }
          const timer = setTimeout(() => {
             abortDelay = null;
             resolve();
          }, ms);
          abortDelay = () => {
             clearTimeout(timer);
             abortDelay = null;
             resolve();
          };
       });

    const playExpands = async (wilds: { reel: number; row: number; mult: number }[]) => {
       if (wilds.length === 0 || expandAborted) return;
       const generation = spinGeneration;
       show = true;
       expandPlaying = true;
       const stillPlaying = () => generation === spinGeneration && !expandAborted;

       try {
          for (const wildData of _.sortBy(wilds, 'reel')) {
             if (!stillPlaying()) return;
             skipRequested = false;
             const wild = { ...wildData };
             if (playedThisSpin.has(wild.reel)) {
                pulseMultiplier(wild);
                continue;
             }
             const lateMult = pendingUpdates.get(wild.reel);
             if (lateMult !== undefined) {
                wild.mult = lateMult;
                pendingUpdates.delete(wild.reel);
             }

             playedThisSpin.add(wild.reel);
             stateGame.cheeseMascotToken += 1;
             await delay(WILD_DROP_LASER_MS);
             if (!stillPlaying()) return;
             if (skipRequested) {
                showExpanded(wild);
                continue;
             }
             context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_wild_drop', forcePlay: true });

             const expandingWild = {
                wild,
                state: 'expand' as const,
                multiplierScale: new Tween(1),
                oncomplete: null as (() => void) | null,
             };
             const completed = new Promise<void>((resolve) => {
                expandingWild.oncomplete = resolve;
             });
             stateGame.expandingWilds = [
                ...stateGame.expandingWilds.filter((existing) => existing.wild.reel !== wild.reel),
                expandingWild,
             ];
             activeWilds = [
                ...activeWilds.filter((existing) => existing.wild.reel !== wild.reel),
                expandingWild,
             ];
             await new Promise<void>((resolve) => {
                let settled = false;
                const done = () => {
                   if (settled) return;
                   settled = true;
                   clearTimeout(introTimer);
                   resolve();
                };
                const introTimer = setTimeout(() => {
                   finishWild(expandingWild);
                   done();
                }, INTRO_TIMEOUT_MS);
                void completed.then(done);
             });
             if (!stillPlaying()) return;
             if (expandingWild.state === 'expand') finishWild(expandingWild);
          }
       } finally {
          if (generation === spinGeneration) expandPlaying = false;
       }
    };

    const beginSpin = () => {
       spinGeneration += 1;
       abortDelay?.();
       for (const expandingWild of activeWilds) finishWild(expandingWild);
       show = false;
       activeWilds = [];
       stateGame.expandingWilds = [];
       pendingUpdates.clear();
       playedThisSpin.clear();
       stateGame.cheeseMascotToken = 0;
       stateGame.multiplierPreview = false;
       expandPlaying = false;
    };

    const releaseExpandingWilds = () => {
       expandAborted = true;
       abortDelay?.();
       for (const expandingWild of stateGame.expandingWilds) {
          expandingWild.oncomplete?.();
          expandingWild.oncomplete = null;
       }
       show = false;
       activeWilds = [];
       stateGame.cheeseMascotToken = 0;
       stateGame.expandingWilds = [];
       pendingUpdates.clear();
       playedThisSpin.clear();
    };

    const clearWildsOnSpinningReels = () => {
       const spinningReels = new Set(
          stateGame.board.flatMap((reel, reelIndex) =>
             reel.reelState.motion === 'spinning' ? [reelIndex] : [],
          ),
       );
       const started = [...spinningReels].filter((reelIndex) => !spinningSnapshot.has(reelIndex));
       spinningSnapshot = spinningReels;
       // A column that is mid-intro has to stay mounted until it finishes or times out.
       if (expandPlaying || started.length === 0) return;

       const startedSet = new Set(started);
       for (const reelIndex of started) playedThisSpin.delete(reelIndex);
       for (const expandingWild of activeWilds) {
          if (startedSet.has(expandingWild.wild.reel)) finishWild(expandingWild);
       }

       stateGame.cheeseMascotToken = 0;

       const nextWilds = activeWilds.filter((expandingWild) => !startedSet.has(expandingWild.wild.reel));
       if (nextWilds.length !== activeWilds.length) {
          activeWilds = nextWilds;
          show = nextWilds.length > 0;
          for (const reelIndex of started) pendingUpdates.delete(reelIndex);
       }

       const nextStateWilds = stateGame.expandingWilds.filter(
          (expandingWild) => !startedSet.has(expandingWild.wild.reel),
       );
       if (nextStateWilds.length !== stateGame.expandingWilds.length) {
          stateGame.expandingWilds = nextStateWilds;
       }
    };

    $effect(clearWildsOnSpinningReels);

    const PREVIEW_WILDS = [
       { reel: 0, row: 2, mult: 10 },
       { reel: 1, row: 2, mult: 10 },
       { reel: 2, row: 2, mult: 10 },
       { reel: 3, row: 2, mult: 20 },
       { reel: 4, row: 2, mult: 20 },
    ];
    let previewShown = false;
    $effect(() => {
       if (previewShown) return;
       if (typeof window === 'undefined') return;
       if (new URLSearchParams(window.location.search).get('wildPreview') !== '1') return;
       previewShown = true;
       stateGame.multiplierPreview = true;
       show = true;
       for (const wild of PREVIEW_WILDS) showExpanded(wild);
    });

    context.eventEmitter.subscribeOnMount({
       bonusSkip: () => releaseExpandingWilds(),
       expandingWildsShow: () => {},
       expandingWildsSpinStart: () => beginSpin(),
       expandingWildsHide: () => {
          show = false;
          activeWilds = [];
          stateGame.cheeseMascotToken = 0;
       },

       expandingWildsNew: async (emitterEvent) => {
          expandAborted = false;
          const sortedIncoming = _.sortBy(emitterEvent.wilds, 'reel');
          await playExpands(sortedIncoming);
       },

       expandingWildsUpdate: async (emitterEvent) => {
          if (expandAborted) return;
          const fresh = emitterEvent.wilds.filter((wild) => !playedThisSpin.has(wild.reel));
          const repeats = emitterEvent.wilds.filter((wild) => playedThisSpin.has(wild.reel));
          if (fresh.length > 0) await playExpands(fresh);
          for (const incoming of repeats) {
             if (expandAborted) return;
             pulseMultiplier(incoming);
          }
       },

       expandingWildsWin: async () => {
          // Wins keep the idle loop. Replaying the expand sheet reads as a second expansion.
       },

       expandingWildsClear: () => {
          show = false;
          activeWilds = [];
          stateGame.cheeseMascotToken = 0;
          stateGame.expandingWilds = [];
          pendingUpdates.clear();
          playedThisSpin.clear();
       },
    });
</script>

{#if expandPlaying}
    <OnPressFullScreen onpress={() => context.stateGameDerived.skipExpandingWild()} />
    <OnHotkey hotkey="Space" onpress={() => context.stateGameDerived.skipExpandingWild()} />
{/if}

<BoardContainer>
    {#if show}
       {#each activeWilds as expandingWild (expandingWild.wild.reel)}
          {@const animationName = EXPANDING_WILD_MAP[expandingWild.state]}
          <Container
             x={getSymbolX(expandingWild.wild.reel)}
             y={SYMBOL_ROW_GAP * 0.5}
          >
             <ExpandingWild
                {animationName}
                loop={expandingWild.state === 'expandedIdle'}
                listener={{
                   complete: () => {
                      if (expandingWild.state === 'expand' || expandingWild.state === 'expandedWin') {
                         expandingWild.state = 'expandedIdle';
                         if (expandingWild.oncomplete) {
                            expandingWild.oncomplete();
                            expandingWild.oncomplete = null;
                         }
                      }
                   },
                }}
             />

             {#if expandingWild.state !== 'expand'}
                {@const badge = multBadge(expandingWild.wild.mult)}
                {#if showMaxLabel}
                   <Container y={MULT_2X_Y} scale={expandingWild.multiplierScale.current}>
                      <Sprite
                         key="multMax"
                         anchor={0.5}
                         width={MULT_MAX_WIDTH}
                         height={MULT_MAX_HEIGHT}
                      />
                   </Container>
                {:else if badge}
                   <Container y={MULT_2X_Y} scale={expandingWild.multiplierScale.current}>
                      <Sprite
                         key={badge.key}
                         anchor={0.5}
                         width={badge.width}
                         height={badge.height}
                      />
                   </Container>
                {:else}
                   <BitmapText
                      scale={expandingWild.multiplierScale.current}
                      y={SYMBOL_SIZE * 0.5 + 70}
                      anchor={0.5}
                      text={`${expandingWild.wild.mult}X`}
                      style={{
                         fontFamily: 'gold',
                         fontSize: 0.5 * SYMBOL_SIZE,
                         wordWrap: false,
                      }}
                   />
                {/if}
             {/if}
          </Container>
       {/each}
    {/if}
</BoardContainer>