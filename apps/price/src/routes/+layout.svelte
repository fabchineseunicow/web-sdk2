<script lang="ts">
  import { type Snippet } from 'svelte';
  import { GlobalStyle } from 'components-ui-html';
  import { Authenticate, LoadI18n } from 'components-shared';
  import { stateBet, stateMeta } from 'state-shared';
  import Game from '../components/Game.svelte';
  import { BET_MODE_META } from '../game/betModeMeta';
  import { setContext } from '../game/context';
  import messagesMap from '../i18n/messagesMap';

  stateMeta.betModeMeta = BET_MODE_META;
  stateBet.activeBetModeKey = 'base';

  type Props = { children: Snippet };

  const props: Props = $props();

  setContext();
</script>

<GlobalStyle>
  <Authenticate>
    <LoadI18n {messagesMap}>
      <Game />
    </LoadI18n>
  </Authenticate>
</GlobalStyle>

{@render props.children()}

<style>
  :global(html),
  :global(body) {
    background-color: black;
    margin: 0;
    overflow: hidden;
    touch-action: manipulation;
    overscroll-behavior: none;
  }
</style>
