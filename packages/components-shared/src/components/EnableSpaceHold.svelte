<script lang="ts" module>
	import { stateBet, stateBetDerived, stateConfigDerived } from 'state-shared';
</script>

<script lang="ts">
	import OnHotkey from './OnHotkey.svelte';

	const spaceHoldOn = () => {
		if (stateConfigDerived.isSpacebarDisabled()) return;
		stateBet.autoSpinsCounter = 0;
		stateBet.isSpaceHold = true;
		stateBetDerived.updateIsTurbo(true, { persistent: true });
	};

	const spaceHoldOff = () => {
		stateBet.isSpaceHold = false;
		stateBetDerived.updateIsTurbo(false, { persistent: true });
	};
</script>

	<OnHotkey
		hotkey="Space"
		disabled={stateConfigDerived.isSpacebarDisabled()}
		onhold={spaceHoldOn}
		onholdend={spaceHoldOff}
	/>
