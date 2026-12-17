<script lang="ts">
    import { Tween } from 'svelte/motion';
    import { cubicOut } from 'svelte/easing'; // Added for smoother "Counter" feel

    import { stateBet } from 'state-shared';
    import { numberToCurrencyString } from 'utils-shared/amount';

    import UiLabel from './UiLabel.svelte';
    import { i18nDerived } from '../i18n/i18nDerived';

    type Props = {
       stacked?: boolean;
       labelFontSize?: number;
       valueFontSize?: number;
    };

    const props: Props = $props();

    // Smoother transition: 400ms duration with a nice ease-out
    const balanceTween = new Tween(stateBet.balanceAmount, {
        duration: 400,
        easing: cubicOut
    });

    const label = $derived(i18nDerived.balance().toUpperCase()); // Force uppercase for "HUD" look
    const value = $derived(numberToCurrencyString(balanceTween.current));

    $effect(() => {
       balanceTween.set(stateBet.balanceAmount);
    });
</script>

<UiLabel
    tiled
    {label}
    {value}
    stacked={props.stacked}
    labelFontSize={props.labelFontSize}
    valueFontSize={props.valueFontSize}
    labelStyle={{
        fontFamily: 'Tahoma, Verdana, sans-serif',
        fontWeight: 'bold',
        fill: 0xFF00FF, // Pink Label
        letterSpacing: 1
    }}
    valueStyle={{
        fontFamily: 'Tahoma, Verdana, sans-serif',
        fontWeight: 'bold',
        fill: 0xffffff, // White Value
        dropShadow: true,
        dropShadowColor: 0xFF00FF,
        dropShadowBlur: 5
    }}
/>