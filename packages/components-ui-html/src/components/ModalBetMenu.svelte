<script lang="ts">
    import { Button, Popup } from 'components-shared';
    import { zIndex } from 'constants-shared/zIndex';
    import { stateModal, stateBet, stateConfig, stateBetDerived } from 'state-shared';

    import BaseIcon from './BaseIcon.svelte';
    import BaseTitle from './BaseTitle.svelte';
    import BaseContent from './BaseContent.svelte';
    import BaseScrollable from './BaseScrollable.svelte';
    import BaseButtonWrap from './BaseButtonWrap.svelte';
    import BaseButtonContent from './BaseButtonContent.svelte';
    import BetMenuAmountToggle from './BetMenuAmountToggle.svelte';
    import { i18nDerived } from '../i18n/i18nDerived';

    const betSteps = $derived([...(stateConfig?.betAmountOptions || [])].sort((a, b) => a - b));
    const currentBet = $derived(stateBet?.betAmount || 0);

    const selectBet = (amount: number) => {
        if (typeof stateBetDerived?.setBetAmount === 'function') {
            stateBetDerived.setBetAmount(amount);
        } else if (stateBet) {
            stateBet.betAmount = amount;
        }
    };

    const confirm = () => {
        if (stateModal) stateModal.modal = null;
    };
</script>

{#if stateModal?.modal?.name === 'betAmountMenu'}
    <Popup zIndex={zIndex.modal} onclose={confirm}>
       <div class="modal-scale-wrapper">
           <BaseContent maxWidth="600px">
              <BaseTitle>
                 <span class="bet-menu-title">
                    {i18nDerived.betMenu()}
                 </span>
              </BaseTitle>

              <div class="scroll-container">
                  <BaseScrollable type="column">
                     <div class="inner-padding">
                        <BetMenuAmountToggle />

                        <div class="bet-grid">
                           {#each betSteps as amount}
                               <button 
                                   type="button"
                                   onclick={() => selectBet(amount)}
                                   class="bet-step-btn"
                                   style="
                                       background: {Math.abs(currentBet - amount) < 0.001 ? '#00FFFF' : '#111'};
                                       color: {Math.abs(currentBet - amount) < 0.001 ? '#000' : '#fff'};
                                   "
                               >
                                   {amount.toFixed(2)}
                               </button>
                           {/each}

                           {#if betSteps.length > 0}
                               <button 
                                   type="button"
                                   onclick={() => selectBet(betSteps[betSteps.length - 1])}
                                   class="max-bet-btn"
                               >
                                   MAX
                               </button>
                           {/if}
                        </div>
                     </div>
                  </BaseScrollable>
              </div>

              <BaseButtonWrap type="full-width">
                 <Button data-test="confirm-button" onclick={confirm}>
                    <BaseIcon width="100%" height="3rem" />
                    <BaseButtonContent>
                       <span class="confirm-text">
                          {i18nDerived.confirm?.() || 'CONFIRM'}
                       </span>
                    </BaseButtonContent>
                 </Button>
              </BaseButtonWrap>
           </BaseContent>
       </div>
    </Popup>
{/if}

<style lang="scss">
    /* --- GLOBAL LAYOUT --- */
    .modal-scale-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        max-width: 95vw; /* Prevents overflow on desktop/tablet */
        position: relative;
        z-index: 10;
        transition: width 0.2s ease-out;
    }

    .bet-menu-title {
        color: #00FFFF; 
        text-transform: uppercase; 
        font-weight: bold;
    }

    .scroll-container {
        height: clamp(300px, 40vh, 500px); 
        display: flex; 
        flex-direction: column;
    }

    .inner-padding {
        flex: 1; 
        padding: 10px 20px 10px 10px;
    }

    .bet-grid {
        display: grid; 
        grid-template-columns: repeat(5, 1fr); 
        gap: 8px; 
        margin-top: 15px;
        box-sizing: border-box; 
    }

    .bet-step-btn {
        border: 1px solid rgba(255,255,255,0.1);
        border-radius: 8px;
        padding: 10px 2px;
        aspect-ratio: 2 / 1;
        font-size: 0.9rem;
        font-weight: bold;
        cursor: pointer;
    }

    .max-bet-btn {
        background: #222; 
        color: #FF00FF; 
        border: 1px solid #FF00FF; 
        border-radius: 8px; 
        font-weight: bold; 
        aspect-ratio: 2 / 1; 
        cursor: pointer;
    }

    .confirm-text {
        font-size: 1.2rem; 
        font-weight: bold; 
        color: #FF00FF;
    }

    /* --- FLUID PORTRAIT SCALING (NO JUMPING) --- */
    @media (orientation: portrait) {
        .modal-scale-wrapper {
            /* Instead of scale(4), we use fluid width */
            width: 92vw; 
            transform: none; 
        }

        /* GHOST KILLER: Ensure second renders don't show */
        :global(.popup-root > div:nth-child(n+2)) {
            display: none !important;
        }

        .scroll-container {
            height: 45vh; /* Scales with phone height */
        }

        .bet-grid {
            /* 4 columns is more stable for portrait than 3 or 5 */
            grid-template-columns: repeat(4, 1fr); 
            gap: 2vw;
        }

        .bet-step-btn, .max-bet-btn {
            /* Text scales smoothly with screen width */
            font-size: clamp(0.9rem, 4vw, 1.2rem) !important;
            padding: 12px 4px;
        }

        .confirm-text {
            font-size: clamp(1.2rem, 6vw, 1.8rem) !important;
        }
    }
</style>