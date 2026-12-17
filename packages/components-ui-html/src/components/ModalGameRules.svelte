<script lang="ts">
    import { Popup } from 'components-shared';
    import { zIndex } from 'constants-shared/zIndex';
    import { stateModal, stateConfigDerived } from 'state-shared';
    import BaseContent from './BaseContent.svelte';
    import BaseScrollable from './BaseScrollable.svelte';
    import WinTableContent from './WinTableContent.svelte';

    const isSocial = $derived(stateConfigDerived.isSocialCasino());
</script>

{#if stateModal.modal?.name === 'gameRules'}
    <Popup zIndex={zIndex.modal} onclose={() => (stateModal.modal = null)}>
       <BaseContent maxWidth="800px">
          <div class="rules-frame">
             <button class="close-btn" onclick={() => (stateModal.modal = null)}>×</button>

             <BaseScrollable type="column">
                <div class="rules-container">
                   <h1 class="rules-header">SYSTEM PROTOCOLS</h1>

                   <div class="rules-content">
                      <section class="rule-block">
                         <h3>CORE ARCHITECTURE</h3>
                         <p>The grid features a 5x5 matrix with 15 fixed win lines. Winning connections are formed from left to right.</p>
                         <p class="wincap-text">MAX WIN: <strong>20,000x</strong> BASE PLAY.</p>
                         <p>NETWORK RTP: <strong>97.0%</strong></p>
                      </section>

                      <section class="rule-block highlight">
                         <h3>EXPANDING WILD [W]</h3>
                         <p>The <strong>WILD</strong> symbol substitutes for all standard symbols. When a Wild is part of a winning connection, it expands to cover all 5 vertical positions on that reel.</p>
                      </section>

                      <section class="rule-block">
                         <h3>MULTIPLIERS</h3>
                         <p>Active Multipliers can appear during winning cycles with values up to <strong>50x</strong>. The total win for that cycle is multiplied by the displayed value.</p>
                      </section>

                      <section class="rule-block">
                         <h3>FREE SPINS</h3>
                         <p>Triggered by 3 or more <strong>SCATTER [S]</strong> symbols:</p>
                         <ul class="rules-list">
                            <li><strong>3 Scatters:</strong> 8 Free Spins</li>
                            <li><strong>4 Scatters:</strong> 12 Free Spins</li>
                            <li><strong>5 Scatters:</strong> 15 Free Spins</li>
                         </ul>
                      </section>

                      <section class="rule-block">
                         <h3>FREE SPINS RE-TRIGGER</h3>
                         <p>Free Spins cannot be retriggered. Additional Scatter symbols during Free Spins do not award extra Free Spins.</p>
                      </section>

                      <section class="rule-block special">
                         <h3>Superspin</h3>
                         <p>Activate <strong>Superspin</strong> for a <strong>5x</strong> chance to trigger all bonuses.</p>
                         <p style="margin-top: 10px; color: #00ffff; font-size: 0.9rem;">
                            <i>3x BASE PLAY</i>
                         </p>
                      </section>

                      <WinTableContent embedded />

                      <section class="rule-block">
                         <h3>GAME MODES</h3>
                         <ul class="bet-list">
                            <li><strong>Standard (1x):</strong> Default play at the selected amount.</li>
                            <li><strong>{isSocial ? 'Bonus Play' : 'Regular'} (150x):</strong> Instantly starts 10 free spins. 150x the selected play amount.</li>
                            <li><strong>Super (300x):</strong> Instantly starts 12 free spins with 1 guaranteed expanding wild. 300x the selected play amount.</li>
                            <li><strong>Mystery (500x):</strong> Highest chance for Epic Bonus. 50% Super Bonus, 10% Epic Bonus, and 40% no bonus. 500x the selected play amount.</li>
                            <li><strong>Superspin (3x):</strong> Increases the play amount by 3x and makes every bonus 5x more likely to trigger.</li>
                            <li><strong>Max or Nothing (1000x):</strong> The first 2 reels are guaranteed. Land expanding wilds on all 5 reels for the max win. 1000x the selected play amount.</li>
                         </ul>
                      </section>

                      <section class="rule-block">
                         <h3>CONTROLS</h3>
                         <ul class="rules-list">
                            <li><strong>Space:</strong> Starts a play, same as the main play button.</li>
                            <li><strong>+ / −:</strong> Change the selected play amount.</li>
                            <li><strong>Auto Play:</strong> Opens a confirmation screen. Auto play starts only after you confirm.</li>
                            <li><strong>Sound:</strong> Mute or change volume from the menu and settings.</li>
                         </ul>
                      </section>
                   </div>

                   <div class="footer-note">
                    <p>Malfunction voids all wins and plays.</p>
                    <p>A consistent internet connection is required.</p>
                    <p>In the event of a disconnection, reload the game to finish any uncompleted rounds.</p>
                    <p>The expected return is calculated over many plays.</p>
                    <p>The game display is not representative of any physical device and is for illustrative purposes only.</p>
                    <p>Winnings are settled according to the amount received from the Remote Game Server and not from events within the web browser.</p>
                    <p>TM and © 2026 Engine.</p>
                    </div>
                </div>
             </BaseScrollable>
          </div>
       </BaseContent>
    </Popup>
{/if}

<style lang="scss">
    $cyan: #00ffff;
    $pink: #ff00ff;
    $dark-bg: #020205;

    .rules-frame {
        position: relative;
        background: $dark-bg;
        border: 1px solid $pink;
        box-shadow: 0 0 15px rgba($pink, 0.2);
        border-radius: 12px;
        height: 85vh;
        overflow: hidden;
        color: #fff;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
    }

    /* --- THE FIX: PORTRAIT & IPAD PRO --- */
    @media (orientation: portrait) {
        /* Force the parent BaseContent wrapper to expand */
        :global(.base-content) {
            width: 100vw !important;
            max-width: 100vw !important;
            padding: 0 !important;
            margin: 0 !important;
            display: flex !important;
            justify-content: center !important;
        }

        .rules-frame {
            /* dvh prevents "jumping" when the address bar hides */
            height: 90dvh !important;
            width: 95vw !important;
            margin: 0 auto !important;
            border-width: 2px;
            flex-shrink: 0 !important;
            overflow-x: hidden !important;
        }

        .rules-container {
            /* Reduce desktop-sized padding that shrinks the usable text area */
            padding: 40px 15px !important;
            width: 100%;
            box-sizing: border-box;
        }

        .rules-header {
            /* clamp ensures text is big on iPad, but fits on small phones */
            font-size: clamp(1.4rem, 5vw, 2.2rem) !important;
            letter-spacing: 2px !important;
            margin-bottom: 30px !important;
        }

        .rule-block {
            padding: 16px !important;
            margin-bottom: 20px !important;
            flex-shrink: 0 !important;
            
            h3 { font-size: clamp(1rem, 3vw, 1.2rem) !important; }
            p { font-size: clamp(0.85rem, 2.5vw, 1rem) !important; }
        }

        .close-btn {
            top: 10px !important;
            right: 10px !important;
            width: 44px !important; /* Larger hit-area for touch */
            height: 44px !important;
            font-size: 24px !important;
        }
    }

    /* --- BASE / DESKTOP STYLES --- */
    .close-btn {
        position: absolute;
        top: 20px;
        right: 20px;
        z-index: 100;
        background: $pink;
        border: none;
        color: white;
        width: 36px;
        height: 36px;
        border-radius: 4px;
        cursor: pointer;
        font-weight: bold;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        &:hover {
            background: $cyan;
            color: #000;
            box-shadow: 0 0 10px $cyan;
        }
    }

    .rules-container {
        padding: 60px 40px;
        text-align: left;
    }

    .rules-header {
        color: $cyan;
        text-align: center;
        font-size: 2rem;
        margin-bottom: 50px;
        letter-spacing: 5px;
        text-shadow: 0 0 10px rgba($cyan, 0.5);
    }

    .rule-block {
        margin-bottom: 30px;
        background: rgba(255, 255, 255, 0.02);
        padding: 24px;
        border-radius: 8px;
        border: 1px solid rgba($cyan, 0.1);

        h3 {
            margin: 0 0 12px 0;
            color: $cyan;
            font-size: 1.1rem;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        p {
            margin: 0;
            line-height: 1.6;
            opacity: 0.85;
        }

        &.highlight { border-left: 4px solid $pink; }
        &.special {
            background: rgba($pink, 0.05);
            border: 1px solid $pink;
        }
    }

    .wincap-text {
        margin-top: 15px !important;
        font-weight: bold;
        color: $pink;
        border: 1px solid $pink;
        padding: 10px;
        border-radius: 4px;
        display: inline-block;
        background: rgba($pink, 0.1);
        text-transform: uppercase;
        letter-spacing: 1px;
    }

    .rules-list, .bet-list {
        margin: 15px 0;
        padding-left: 20px;
        li {
            margin: 8px 0;
            opacity: 0.9;
            strong { color: $cyan; }
        }
    }

    .footer-note {
        margin-top: 60px;
        padding: 30px;
        text-align: center;
        border-top: 1px solid rgba($cyan, 0.1);
        font-size: 0.85rem;
        opacity: 0.4;
        p { margin: 6px 0; letter-spacing: 1px; }
    }
</style>