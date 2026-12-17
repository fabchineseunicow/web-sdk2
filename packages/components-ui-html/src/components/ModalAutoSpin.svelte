<script lang="ts">
  import { Popup } from 'components-shared';
  import { zIndex } from 'constants-shared/zIndex';
  import { stateModal } from 'state-shared';
  import { scrollIntoView } from 'utils-shared/scroll';

  import BaseContent from './BaseContent.svelte';
  import BaseTitle from './BaseTitle.svelte';
  import BaseScrollable from './BaseScrollable.svelte';
  import BaseButtonWrap from './BaseButtonWrap.svelte';
  import AutoSpinsOptions from './AutoSpinsOptions.svelte';
  import AutoSpinsAdvanced from './AutoSpinsAdvanced.svelte';
  import AutoSpinsStartButton from './AutoSpinsStartButton.svelte';
  import { i18nDerived } from '../i18n/i18nDerived';
</script>

{#if stateModal.modal?.name === 'autoSpin'}
  <Popup zIndex={zIndex.modal} onclose={() => (stateModal.modal = null)}>
    <div class="modal-fluid-wrapper">
      <BaseContent maxWidth="100%">
        <BaseTitle>
          {i18nDerived.autoSpins()}
        </BaseTitle>
        <BaseScrollable type="column">
          {#snippet children({ element })}
            <div class="subtitle" data-test="number-of-rounds">{i18nDerived.numberOfRounds()}</div>
            <AutoSpinsOptions />
            <AutoSpinsAdvanced
              ontoggle={(duration) => {
                if (element) {
                  scrollIntoView({ element, duration });
                }
              }}
            />
          {/snippet}
        </BaseScrollable>
        <BaseButtonWrap type="full-width">
          <AutoSpinsStartButton />
        </BaseButtonWrap>
      </BaseContent>
    </div>
  </Popup>
{/if}

<style lang="scss">
  /* FLUID SCALING: 
     clamp(min, preferred, max) 
     This calculates size based on Viewport Width (vw).
  */
  .modal-fluid-wrapper {
    display: flex;
    flex-direction: column;
    margin: 0 auto;
    
    /* Width scales smoothly between 300px and 600px */
    width: clamp(300px, 95vw, 600px);
    
    /* Base font size scales smoothly so everything inside grows/shrinks */
    font-size: clamp(14px, 4vw, 24px); 
    padding: 1rem;
  }

  .subtitle {
    /* Margin and text scale with the fluid base font size */
    margin-bottom: 0.5em; 
    font-size: 0.8em;
    opacity: 0.7;
    text-transform: uppercase;
    font-weight: bold;
    letter-spacing: 0.05em;
  }

  /* Target global child components with fluid sizes */
  :global(.base-title-root) {
    font-size: 1.8em !important; 
    margin-bottom: 0.8em !important;
  }

  :global(.auto-spins-options-root) {
    gap: 0.5em !important;
    margin-bottom: 1em !important;
  }

  :global(.base-button-wrap-root) {
    margin-top: 1em !important;
  }

  /* Keep your ghost killer just in case */
  :global(.popup-root > div:not(:first-child)) {
      display: none !important;
  }
</style>