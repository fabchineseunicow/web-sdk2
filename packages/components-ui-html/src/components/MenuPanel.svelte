<script lang="ts">
    import { desktopHudLayout, getContextLayout } from 'utils-layout';
    import { stateUi, stateModal, stateSound } from 'state-shared';

    import ModalSettingsSound from './ModalSettingsSound.svelte';
    import { i18nDerived } from '../i18n/i18nDerived';

    const { stateLayoutDerived } = getContextLayout();

    let innerWidth = $state(0);
    let innerHeight = $state(0);

    const hud = $derived(desktopHudLayout(innerWidth, innerHeight));
    const panelLeft = $derived(hud.bonusLeft + hud.bonusW + 16);
    const panelBottom = $derived(innerHeight - (hud.bonusCenterY + hud.bonusH / 2 + 12));

    const openGameInfo = () => {
        stateUi.menuOpen = false;
        stateModal.modal = { name: 'gameRules' };
    };

    // The opening click would otherwise land on the backdrop and close the panel immediately.
    let closeArmed = $state(false);
    $effect(() => {
        if (!stateUi.menuOpen) {
            closeArmed = false;
            return;
        }
        closeArmed = false;
        const id = setTimeout(() => {
            closeArmed = true;
        }, 300);
        return () => clearTimeout(id);
    });

    const closeMenu = () => {
        if (!closeArmed) return;
        stateUi.menuOpen = false;
    };
</script>

<svelte:window bind:innerWidth bind:innerHeight />

{#if stateUi.menuOpen && stateLayoutDerived.layoutType() === 'desktop'}
    {#if closeArmed}
        <button class="backdrop" aria-label="Close menu" onclick={closeMenu}></button>
    {/if}
    <div class="panel" style="left: {panelLeft}px; bottom: {panelBottom}px;">
        <div class="volume-scroll scrollY">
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
        <button class="game-info" onclick={openGameInfo}>GAME INFO</button>
    </div>
{/if}

<style lang="scss">
    $cyan: #00ffff;
    $pink: #ff00ff;

    .backdrop {
        position: fixed;
        inset: 0;
        border: 0;
        padding: 0;
        background: transparent;
        z-index: 10000;
        cursor: default;
    }

    .panel {
        position: fixed;
        z-index: 10001;
        pointer-events: auto;
        width: min(360px, calc(100vw - 48px));
        max-height: min(420px, 58vh);
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 16px;
        box-sizing: border-box;
        background: #020205;
        color: #fff;
        border: 1px solid $pink;
        border-radius: 12px;
        box-shadow: 0 0 18px rgba($pink, 0.25);
    }

    .volume-scroll {
        display: flex;
        flex-direction: column;
        gap: 14px;
        overflow-y: auto;
        min-height: 0;
        max-height: 280px;
        padding-right: 4px;
        text-align: left;
    }

    .game-info {
        flex: none;
        width: 100%;
        border: 1px solid $cyan;
        background: transparent;
        color: $cyan;
        font-weight: 800;
        letter-spacing: 0.14em;
        padding: 12px 16px;
        border-radius: 8px;
        cursor: pointer;

        &:hover {
            background: $cyan;
            color: #000;
        }
    }
</style>
