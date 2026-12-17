<script lang="ts">
  import { Popup } from 'components-shared';
  import { zIndex } from 'constants-shared/zIndex';
  import { stateModal } from 'state-shared';

  import BaseContent from './BaseContent.svelte';
</script>

{#if stateModal.modal?.name === 'error'}
  <Popup zIndex={zIndex.modal} persistent onclose={() => (stateModal.modal = null)}>
    <div class="modal-scale-wrapper">
      <BaseContent maxWidth="100%">
        {@const error = stateModal.modal?.error}
        <span class="error-header">Sorry, something went wrong.</span>
        <div class="scrollY error-text">
          {#if error}
            {#if error?.error && error?.message}
              <span>{JSON.stringify(error.error || 'unknown')}</span>
              <p>{JSON.stringify(error.message || 'unknown')}</p>
            {:else}
              <p>{error}</p>
            {/if}
          {:else}
            <span>unknown error</span>
          {/if}
        </div>
      </BaseContent>
    </div>
  </Popup>

{:else if stateModal.modal?.name === 'insufficientBalance'}
  <Popup zIndex={zIndex.modal} onclose={() => (stateModal.modal = null)}>
    <div class="modal-scale-wrapper">
      <BaseContent maxWidth="400px">
        <div class="insufficient-container">
          <h2 class="title">INSUFFICIENT BALANCE</h2>
          <p class="message">You don't have enough balance to play.</p>
          
          <div class="actions">
            <button class="btn-close" onclick={() => (stateModal.modal = null)}>
              CLOSE
            </button>
          </div>
        </div>
      </BaseContent>
    </div>
  </Popup>
{/if}

<style lang="scss">
  /* --- GLOBAL ALIGNMENT --- */
  .modal-scale-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 95vw;
    position: relative;
    z-index: 10;
    transition: width 0.2s ease-out;
  }

  .error-header {
    font-weight: bold;
    color: #ff4444;
  }

  .error-text {
    max-height: 150px;
    max-width: 480px;
    border-radius: 8px;
    border: 1px solid red;
    white-space: normal;
    padding: 1rem;
    text-align: center;
    overflow-y: auto;
  }

  .insufficient-container {
    text-align: center;
    padding: 1.5rem;
    background: #000;
    border-radius: 12px;
    border: 1px solid rgba(255, 0, 255, 0.3);

    .title {
      color: #ff00ff;
      font-size: 1.5rem;
      font-weight: bold;
      margin-bottom: 1rem;
      text-transform: uppercase;
    }

    .message {
      color: #ffffff;
      margin-bottom: 2rem;
      font-size: 1.1rem;
      line-height: 1.4;
    }

    .btn-close {
      padding: 0.75rem 2.5rem;
      border-radius: 4px;
      font-weight: bold;
      cursor: pointer;
      border: none;
      background: #ff00ff;
      color: white;
    }
  }

  /* --- FLUID PORTRAIT SCALING --- */
  @media (orientation: portrait) {
    .modal-scale-wrapper {
      /* Removed scale(6.0) - replaced with fluid width */
      width: 90vw;
      transform: none; 
    }

    /* GHOST KILLER */
    :global(.popup-root > div:nth-child(n+2)) {
        display: none !important;
    }

    .insufficient-container {
        padding: 1.5rem;
        
        .title {
            /* clamp(min, preferred, max) ensures smooth scaling */
            font-size: clamp(1.4rem, 6vw, 2.2rem) !important;
            margin-bottom: 1rem;
        }

        .message {
            font-size: clamp(1rem, 4vw, 1.3rem) !important;
            margin-bottom: 2rem;
        }

        .btn-close {
            font-size: clamp(1.1rem, 5vw, 1.5rem) !important;
            width: 80%; /* Easier to hit on mobile */
        }
    }

    .error-header {
        font-size: clamp(1.2rem, 5vw, 1.8rem) !important;
    }

    .error-text {
        font-size: clamp(0.9rem, 3.5vw, 1.1rem) !important;
        max-width: 85vw;
    }
  }
</style>