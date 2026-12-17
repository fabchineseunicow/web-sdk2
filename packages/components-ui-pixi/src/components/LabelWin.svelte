<script lang="ts">
  import { Tween } from 'svelte/motion';
  import { Container } from 'pixi-svelte'; 
  import { stateBet } from 'state-shared';
  import { bookEventAmountToCurrencyString } from 'utils-shared/amount';

  import UiLabel from './UiLabel.svelte';
  import { i18nDerived } from '../i18n/i18nDerived';

  type Props = {
    stacked?: boolean;
    labelFontSize?: number;
    valueFontSize?: number;
  };

  const props: Props = $props();
  const winBookEventAmountTween = new Tween(stateBet.winBookEventAmount);
  const label = $derived(i18nDerived.win());
  const value = $derived(bookEventAmountToCurrencyString(winBookEventAmountTween.current));
  const valueFont = $derived(
    (props.valueFontSize ?? 20) * (!value || value.length <= 10 ? 1 : Math.max(0.55, 10 / value.length)),
  );

  $effect(() => {
    winBookEventAmountTween.set(stateBet.winBookEventAmount);
  });
</script>

<Container>
  <UiLabel
    tiled
    {label}
    {value}
    stacked={props.stacked}
    labelFontSize={props.labelFontSize}
    valueFontSize={valueFont}
  />
</Container>