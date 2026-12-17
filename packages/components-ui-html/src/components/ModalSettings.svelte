<script lang="ts">
  import { zIndex } from 'constants-shared/zIndex';
  import { Popup } from 'components-shared';
  import { stateModal, stateSound } from 'state-shared';

  import BaseTitle from './BaseTitle.svelte';
  import BaseContent from './BaseContent.svelte';
  import BaseScrollable from './BaseScrollable.svelte';
  import ModalSettingsSound from './ModalSettingsSound.svelte';
  import { i18nDerived } from '../i18n/i18nDerived';
</script>

{#if stateModal.modal?.name === 'settings'}
  <Popup zIndex={zIndex.modal} onclose={() => (stateModal.modal = null)}>
    <div class="modal-scale-wrapper">
      <BaseContent maxWidth="100%">
        <BaseTitle>{i18nDerived.settings()}</BaseTitle>
        <BaseScrollable type="column">
          <div class="wrap">
            <ModalSettingsSound bind:value={stateSound.volumeValueMaster}>
              {i18nDerived.masterVolume()}
            </ModalSettingsSound>

            <ModalSettingsSound bind:value={stateSound.volumeValueMusic}>
              {i18nDerived.musicVolume()}
            </ModalSettingsSound>

            <ModalSettingsSound bind:value={stateSound.volumeValueSoundEffect}>
              {i18nDerived.soundEffectVolume()}
            </ModalSettingsSound>
          </div>
        </BaseScrollable>
      </BaseContent>
    </div>
  </Popup>
{/if}

<style lang="scss">
  .modal-scale-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    position: relative;
    z-index: 10;
  }

  .wrap {
    display: flex;
    flex-direction: column;
    gap: 1rem;

    @media (min-width: 480px) {
      min-width: 360px;
    }

    @media (min-width: 800px) {
      min-width: 480px;
    }
  }

  /* --- STABILIZED PORTRAIT SCALE --- */
  @media (orientation: portrait) {
    /* Stop the parent BaseContent from strangling the width */
    :global(.base-content) {
        width: 100vw !important;
        max-width: 100vw !important;
        padding: 0 !important;
        margin: 0 !important;
    }

    .modal-scale-wrapper {
      /* Remove the scale(4.5) which causes blur/cutoff */
      width: 92vw !important;
      margin: 0 auto !important;
      /* Use dvh for stable height on mobile */
      max-height: 80dvh !important;
    }

    .wrap {
      /* Use clamp to scale the gap based on screen height */
      gap: clamp(1.5rem, 5dvh, 4rem) !important; 
      padding: 2rem 10px !important;
      width: 100%;
      box-sizing: border-box;
    }

    /* KILL THE DOUBLE IMAGE / GHOSTING */
    :global(.popup-root > div:not(:first-child)) {
        display: none !important;
        opacity: 0 !important;
    }

    /* Smooth Title Scaling */
    :global(.base-title-root), 
    :global(h2) {
      font-size: clamp(1.5rem, 6vw, 2.5rem) !important;
      margin-bottom: 2rem !important;
      text-align: center;
    }

    /* Volume labels scale with screen width */
    :global(.modal-settings-sound-label) {
      font-size: clamp(1rem, 4vw, 1.5rem) !important;
      font-weight: 900 !important;
      margin-bottom: 0.8rem !important;
      text-transform: uppercase;
    }

    /* Beef up the range inputs without blurry scaling */
    :global(.range-input-wrapper) {
      width: 100% !important;
      height: 40px !important; 
    }
  }
</style>
