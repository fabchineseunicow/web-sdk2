<script lang="ts">
    import { Text, Container, Rectangle } from 'pixi-svelte';
    import { WHITE } from 'constants-shared/colors';

    type Props = {
       label: string;
       value: string;
       stacked?: boolean;
       labelFontSize?: number;
       valueFontSize?: number;
    };

    const props: Props = $props();

    const labelSize = $derived(props.labelFontSize ?? 12);
    const valueSize = $derived(props.valueFontSize ?? 20);
    const labelStyle = $derived({
       fontFamily: 'Tahoma, Verdana, sans-serif',
       fontSize: labelSize,
       fill: '#00ffff',
       fontWeight: 'bold' as const,
       letterSpacing: props.labelFontSize ? 3 : 1.5,
    });
    const valueStyle = $derived({
       fontFamily: 'Tahoma, Verdana, sans-serif',
       fontSize: valueSize,
       fill: WHITE,
       fontWeight: 'bold' as const,
    });
    const stackedLabelY = $derived(
       props.labelFontSize ? -(valueSize / 2 + 8 + labelSize / 2) : -16,
    );
    const stackedValueY = $derived(props.labelFontSize ? 0 : 10);
</script>

<Container>
    {#if props.stacked}
        <Text anchor={0.5} text={props.label.toUpperCase()} style={labelStyle} y={stackedLabelY} />
        <Text anchor={0.5} text={props.value} style={valueStyle} y={stackedValueY} />
    {:else}
        <Text anchor={{ x: 1, y: 0.5 }} text={props.label.toUpperCase()} style={labelStyle} x={-8} />
        <Text anchor={{ x: 0, y: 0.5 }} text={props.value} style={valueStyle} x={8} />
    {/if}
</Container>