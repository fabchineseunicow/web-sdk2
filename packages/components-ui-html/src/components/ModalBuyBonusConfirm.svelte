<script lang="ts">
    import { Popup } from 'components-shared';
    import { zIndex } from 'constants-shared/zIndex';
    import { stateBet, stateModal, stateUi, INFINITY_MARK } from 'state-shared';
    import { getContextEventEmitter } from 'utils-event-emitter';
    import { numberToCurrencyString } from 'utils-shared/amount'; // Match your shop util

    import BaseTitle from './BaseTitle.svelte';
    import BaseContent from './BaseContent.svelte';
    import BaseScrollable from './BaseScrollable.svelte';
    import { stateBonus, stateBonusDerived } from '../stateBonus.svelte';
    import { i18nDerived } from '../i18n/i18nDerived';
    import type { EmitterEventModal } from '../types';

    const { eventEmitter } = getContextEventEmitter<EmitterEventModal>();

    function handleConfirm(e: MouseEvent) {
       e.preventDefault();
       e.stopPropagation();

       const data = stateBonusDerived.selectedBetModeData();
       stateBet.activeBetModeKey = stateBonus.selectedBetModeKey;

       if (data.type === 'buy') {
          eventEmitter.broadcast({ type: 'bet' });
       }

       if (data.type === 'activate') {
          stateUi.autoSpinsLossLimitText = INFINITY_MARK;
          stateUi.autoSpinsSingleWinLimitText = INFINITY_MARK;
       }

       eventEmitter.broadcast({ type: 'soundPressGeneral' });
       stateModal.modal = null;
    }

    const selected = $derived(stateBonusDerived.selectedBetModeData());
    const isSpinMode = $derived(selected?.type === 'activate');
    const totalCost = $derived(stateBet.betAmount * (selected?.costMultiplier ?? 1));
</script>

{#if stateModal.modal?.name === 'buyBonusConfirm'}
    <Popup zIndex={zIndex.dialog} onclose={() => (stateModal.modal = { name: 'buyBonus' })}>

       <div
          class="confirm-card {isSpinMode ? 'goobz-theme' : 'bonus-theme'}"
          onclick={(e) => e.stopPropagation()}
       >

          {#if isSpinMode}
            <div class="hazard-stripe"></div>
          {/if}

          <BaseContent maxWidth="500px">
             <div class="title-wrap">
                <BaseTitle>
                   {selected?.text?.title}
                </BaseTitle>
             </div>

             <div class="description-text">
                <BaseScrollable type="column">
                   <div class="text-block">
                      {selected?.text?.description || selected?.text?.dialog}
                   </div>

                   <div class="price-display">
                      CAN BE PLAYED FOR : {numberToCurrencyString(totalCost)}
                   </div>
                </BaseScrollable>
             </div>

             <div class="action-area">
                <button
                    type="button"
                    class="custom-confirm-btn"
                    onclick={handleConfirm}
                >
                    {i18nDerived.confirm()}
                </button>
             </div>
          </BaseContent>
       </div>

    </Popup>
{/if}

<style>
    .confirm-card {
        background: #0a0a0a;
        border-radius: 24px;
        position: relative;
        overflow: hidden;
        border: 2px solid rgba(255, 255, 255, 0.1);
        padding: 45px 30px 30px 30px;
        box-shadow: 0 40px 80px rgba(0, 0, 0, 0.7);
        min-width: 420px;
        pointer-events: auto !important;
        z-index: 10;
    }

    .bonus-theme { border-color: #00e5ff; }
    .goobz-theme { border-color: #ff4e00; }

    .hazard-stripe {
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 12px;
        background: repeating-linear-gradient(45deg, #ff4e00, #ff4e00 15px, #000 15px, #000 30px);
        border-bottom: 1px solid #ff4e00;
        z-index: 11;
    }

    .title-wrap :global(h2) {
        font-size: 2.2rem !important;
        font-weight: 900 !important;
        font-style: italic !important;
        text-transform: uppercase !important;
        text-align: center !important;
        margin: 0 !important;
    }

    .bonus-theme :global(h2) { color: #00e5ff; text-shadow: 0 0 15px rgba(0, 229, 255, 0.5); }
    .goobz-theme :global(h2) { color: #ff4e00; text-shadow: 0 0 15px rgba(255, 78, 0, 0.5); }

    .description-text {
        margin: 20px 0 30px 0;
        color: rgba(255, 255, 255, 0.75);
        text-align: center;
        font-size: 1.1rem;
        line-height: 1.6;
    }

    .text-block {
        margin-bottom: 20px;
        white-space: pre-line;
    }

    .price-display {
        font-weight: 900;
        font-size: 1.4rem;
        letter-spacing: 1px;
    }

    .bonus-theme .price-display { color: #00e5ff; }
    .goobz-theme .price-display { color: #ff4e00; }

    .action-area {
        width: 100%;
        display: flex;
        justify-content: center;
        position: relative;
        z-index: 20;
    }

    .custom-confirm-btn {
        width: 100%;
        height: 60px;
        background: #1a1a1a;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        color: white;
        font-size: 1.2rem;
        font-weight: 900;
        text-transform: uppercase;
        letter-spacing: 2px;
        cursor: pointer !important;
        pointer-events: auto !important;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
    }

    .custom-confirm-btn:hover {
        background: #252525;
        border-color: rgba(255, 255, 255, 0.4);
    }

    .custom-confirm-btn:active {
        background: #111;
        transform: scale(0.98);
    }
</style>