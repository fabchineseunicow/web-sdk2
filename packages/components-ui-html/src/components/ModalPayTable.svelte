<script lang="ts">
    import { Popup } from 'components-shared';
    import { zIndex } from 'constants-shared/zIndex';
    import { stateModal } from 'state-shared';
    import BaseScrollable from './BaseScrollable.svelte';
    import WinTableContent from './WinTableContent.svelte';
</script>

{#if stateModal.modal?.name === 'payTable'}
    <Popup zIndex={zIndex.modal} onclose={() => (stateModal.modal = null)}>
        <div class="card-frame" onclick={(e) => e.stopPropagation()} role="presentation">
            <button class="close-btn" onclick={() => (stateModal.modal = null)}>&times;</button>
            <div class="modal-body-wrapper">
                <BaseScrollable type="column">
                    <WinTableContent />
                </BaseScrollable>
            </div>
        </div>
    </Popup>
{/if}

<style lang="scss">
    $pink: #ff00ff;
    $bg: #050505;

    .card-frame {
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: $bg;
        border: 2px solid #222;
        border-radius: 20px;
        width: 90vw;
        max-width: 1100px;
        height: 85vh;
        display: flex;
        flex-direction: column;
        color: #fff;
        z-index: 100;
        box-shadow: 0 0 100px rgba(0, 0, 0, 1);
        overflow: hidden;

        @media (max-width: 600px) {
            width: 96vw;
            height: 90vh;
            border-radius: 12px;
        }
    }

    .modal-body-wrapper {
        flex: 1;
        position: relative;
        overflow: hidden;
    }

    .close-btn {
        position: absolute;
        top: 1em;
        right: 1em;
        z-index: 10;
        background: #111;
        border: 1px solid #333;
        color: #fff;
        width: 2.5em;
        height: 2.5em;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        &:hover { background: $pink; color: #000; }
    }
</style>
