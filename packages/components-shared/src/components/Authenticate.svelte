<script lang="ts">
  import { onMount, type Snippet } from 'svelte';

  import { requestAuthenticate, requestReplay } from 'rgs-requests';
  import { stateUrlDerived, stateBet, stateConfig, stateMeta, stateModal, stateUi, type BetModeData } from 'state-shared';
  import { API_AMOUNT_MULTIPLIER, MOST_USED_BET_INDEXES } from 'constants-shared/bet';

  const cloneRound = (value: unknown) => JSON.parse(JSON.stringify(value));

  const betModeFromConfig = (
    key: string,
    mode: { costMultiplier?: number; feature?: boolean; type?: string } | undefined,
  ): BetModeData => {
    const type: BetModeData['type'] =
      mode?.type === 'buy' || mode?.type === 'activate'
        ? mode.type
        : /bonus|buy/i.test(key)
          ? 'buy'
          : /spin|ante|boost/i.test(key)
            ? 'activate'
            : mode?.feature
              ? 'buy'
              : 'activate';
    const title = key.replace(/_/g, ' ');
    return {
      mode: key,
      costMultiplier: typeof mode?.costMultiplier === 'number' ? mode.costMultiplier : 1,
      type,
      parent: '',
      children: '',
      assets: {
        icon: '',
        volatility: '',
        button: '',
        dialogImage: '',
        dialogVolatility: '',
      },
      text: {
        title,
        dialog: '',
        description: '',
        button: type === 'buy' ? 'BUY' : 'ACTIVATE',
        tickerIdle: '',
        tickerSpin: '',
      },
    };
  };

  type Props = { children: Snippet };

  const props: Props = $props();

  let authenticated = $state(false);
  let errorMessage = $state(""); // Local state to track the specific error

  const authenticate = async () => {
    try {
      const authenticateData = await requestAuthenticate({
        rgsUrl: stateUrlDerived.rgsUrl(),
        sessionID: stateUrlDerived.sessionID(),
        language: stateUrlDerived.lang(),
      });

      // Handle RGS internal error response
      if (authenticateData?.error) {
        throw new Error("AUTH_FAILED");
      }

      // --- Balance Processing ---
      if (authenticateData?.balance) {
        stateBet.currency = authenticateData.balance.currency;
        stateBet.balanceAmount = authenticateData.balance.amount / API_AMOUNT_MULTIPLIER;
      }

      // --- Config / Jurisdiction Processing ---
      if (authenticateData?.config) {
        if (authenticateData.config.jurisdiction) {
          stateConfig.jurisdiction = {
            ...stateConfig.jurisdiction,
            ...authenticateData.config.jurisdiction,
          };
        }

        const betLevels = authenticateData.config.betLevels || [];
        stateConfig.betAmountOptions = betLevels.map((level) => level / API_AMOUNT_MULTIPLIER);
        stateConfig.betMenuOptions = stateConfig.betAmountOptions.filter((_, index) =>
          MOST_USED_BET_INDEXES.includes(index),
        );

        if (authenticateData.config.defaultBetLevel) {
          stateConfig.defaultBetLevel =
            authenticateData.config.defaultBetLevel / API_AMOUNT_MULTIPLIER;
        }

        const betModes = authenticateData.config.betModes as
          | Record<
              string,
              { costMultiplier?: number; mode?: string; feature?: boolean; type?: string }
            >
          | undefined;
        if (betModes) {
          for (const [key, mode] of Object.entries(betModes)) {
            const normalized = key.toUpperCase();
            const existing =
              stateMeta.betModeMeta[key] ||
              stateMeta.betModeMeta[normalized] ||
              stateMeta.betModeMeta[key.toLowerCase()];
            if (existing) {
              if (typeof mode?.costMultiplier === 'number') {
                existing.costMultiplier = mode.costMultiplier;
              }
              continue;
            }
            if (normalized === 'BASE') continue;
            stateMeta.betModeMeta[normalized] = betModeFromConfig(normalized, mode);
          }
        }
      }

      // --- Round / Resume State Processing ---
      if (authenticateData?.round) {
        if(authenticateData.round?.state) {
          // @ts-ignore
          stateBet.betToResume =  authenticateData.round;
        }

        if(authenticateData.round?.amount) {
          const betAmountValue =
            authenticateData.round.amount > 0
              ? authenticateData.round.amount / API_AMOUNT_MULTIPLIER
              : 0;
          stateBet.betAmount = betAmountValue;
          stateBet.wageredBetAmount = betAmountValue;
        }

        if (authenticateData.round?.mode) {
          stateBet.activeBetModeKey = authenticateData.round.mode;
        }
      }
      
      // If we got here, everything is valid
      return true;

    } catch (error) {
      console.error("Authentication Error:", error);
      // Requirement: Show Error 67
      errorMessage = "Error 67 - Contact Support";
      stateModal.modal = { name: 'error', error: errorMessage };
      return false;
    }
  };

  const parseReplayAmount = (rawAmount: number) => {
    if (!rawAmount) return 0;
    return rawAmount >= API_AMOUNT_MULTIPLIER / 100
      ? rawAmount / API_AMOUNT_MULTIPLIER
      : rawAmount;
  };

  const normalizeReplayRound = (data: any) => {
    const round = data?.round ?? data?.data ?? data;
    const state = round?.state ?? round?.events ?? data?.state ?? data?.events;
    if (!state || !Array.isArray(state) || state.length === 0) {
      return null;
    }

    const amount = parseReplayAmount(
      Number(round?.amount ?? data?.amount ?? stateUrlDerived.amount()) || 0,
    );
    const mode = (round?.mode || stateUrlDerived.mode() || 'BASE').toString();

    return {
      ...round,
      state,
      amount: amount * API_AMOUNT_MULTIPLIER,
      event: '0',
      active: true,
      mode,
      payoutMultiplier: round?.payoutMultiplier ?? data?.payoutMultiplier ?? 0,
    };
  };

  const unique = (values: string[]) => [...new Set(values.filter(Boolean))];

  const handleReplay = async () => {
    try {
      if (stateUrlDerived.currency()) {
        stateBet.currency = stateUrlDerived.currency();
      }

      const replayAmount = parseReplayAmount(stateUrlDerived.amount());
      stateBet.betAmount = replayAmount;
      stateBet.wageredBetAmount = replayAmount;
      stateBet.activeBetModeKey = stateUrlDerived.mode() || 'BASE';

      const hosts = unique([
        stateUrlDerived.rgsUrl(),
        'rgsd.engine.io',
        'rgs.stake-engine.com',
      ]);
      const games = unique([
        stateUrlDerived.game(),
        stateUrlDerived.game().replaceAll('-', '_'),
        stateUrlDerived.game().replaceAll('_', '-'),
      ]);
      const versions = unique([stateUrlDerived.version()]);
      const modes = unique([
        stateUrlDerived.mode(),
        stateUrlDerived.mode().toUpperCase(),
        stateUrlDerived.mode().toLowerCase(),
      ]);
      const events = unique([stateUrlDerived.event()]);

      let data: any = null;
      let replayBet = null as ReturnType<typeof normalizeReplayRound>;

      outer: for (const rgsUrl of hosts) {
        for (const game of games) {
          for (const version of versions) {
            for (const mode of modes) {
              for (const event of events) {
                try {
                  const next = await requestReplay({ rgsUrl, game, version, mode, event });
                  const normalized = normalizeReplayRound(next);
                  if (normalized) {
                    data = next;
                    replayBet = normalized;
                    break outer;
                  }
                  if (!data) data = next;
                } catch (error) {
                  console.error('Replay request failed', { rgsUrl, game, version, mode, event, error });
                }
              }
            }
          }
        }
      }

      if ((data as { error?: unknown })?.error && !replayBet) {
        throw new Error('REPLAY_FAILED');
      }

      if (!replayBet) {
        throw new Error('REPLAY_EMPTY');
      }

      stateBet.activeBetModeKey = replayBet.mode;
      // @ts-ignore
      stateBet.replayRound = cloneRound(replayBet);
      // @ts-ignore
      stateBet.betToResume = cloneRound(replayBet);
      return true;
    } catch (error) {
      console.error('Replay Error:', error);
      errorMessage = 'Error 67 - Contact Support';
      stateModal.modal = { name: 'error', error: errorMessage };
      return false;
    }
  };

  onMount(async () => {
    // --- 1. RGS URL TAMPER CHECK ---
    if (typeof window !== 'undefined' && !stateUrlDerived.replay()) {
      const params = new URLSearchParams(window.location.search);
      const currentRgs = params.get('rgs_url');
      const storedRgs = sessionStorage.getItem('original_rgs_url');

      if (currentRgs) {
        if (!storedRgs) {
          // Set the "Gold Standard" URL on first load
          sessionStorage.setItem('original_rgs_url', currentRgs);
        } else if (currentRgs !== storedRgs) {
          // URL was changed manually in the address bar
          errorMessage = "Error 67 - Contact Support";
          stateModal.modal = { name: 'error', error: errorMessage };
          return; // STOP execution: authenticated remains false
        }
      }
    }

    // --- 2. AUTHENTICATION / REPLAY FLOW ---
    let success = false;
    if(stateUrlDerived.replay()) {
      stateUi.config.mode = 'replay';
      success = await handleReplay();
    } else {
      stateUi.config.mode = 'default';
      success = await authenticate();
    }

    // --- 3. FINAL VALIDATION ---
    // Only allow children (Game + Loaders) to render if successful
    if (success && !errorMessage) {
      authenticated = true;
    }
  });
</script>

{#if authenticated}
  {@render props.children()}
{:else if errorMessage}
  <div class="security-error-overlay">
    <div class="error-box">
      <h1>CRITICAL ERROR</h1>
      <p>{errorMessage}</p>
    </div>
  </div>
{/if}

<style>
  .security-error-overlay {
    position: fixed;
    inset: 0;
    background: black;
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
    font-family: sans-serif;
  }

  .error-box {
    text-align: center;
    border: 1px solid #ff4d4d;
    padding: 2rem;
    background: rgba(255, 0, 0, 0.05);
  }

  h1 { color: #ff4d4d; margin: 0 0 1rem 0; font-size: 1.5rem; }
</style>