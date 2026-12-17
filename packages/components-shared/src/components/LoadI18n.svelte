<script lang="ts">
	// https://lingui.dev/installation#vite
	// https://lingui.dev/tutorials/javascript
	// https://lingui.dev/ref/vite-plugin

	import { stateI18nDerived, stateUrlDerived, stateConfig, type Language } from 'state-shared';
	import { onMount, type Snippet } from 'svelte';
	import type { MessagesMap } from 'utils-shared/i18n';

	type Props = {
		debug?: boolean;
		children: Snippet;
		messagesMap: MessagesMap;
	};

	const props: Props = $props();

	let loaded = $state(false);

	const loadMessages = (lang: Language) => {
		const messages = props.messagesMap[lang];
		if (props.debug) console.log({ messages });
		return messages;
	};

	onMount(() => {
		try {
			const requested: Language =
				stateConfig.jurisdiction.socialCasino || stateUrlDerived.social()
					? 'en'
					: stateUrlDerived.lang();
			const messages = loadMessages(requested);
			if (messages) {
				stateI18nDerived.init(requested, messages);
			} else {
				stateI18nDerived.init('en', loadMessages('en') || {});
			}
		} catch (error) {
			console.error("Loading fallback locale 'en' because of error", error);
			try {
				const messages = loadMessages('en');
				stateI18nDerived.init('en', messages);
			} catch (error) {
				console.error("Loading fallback locale 'en' without any messages because of error", error);
				stateI18nDerived.init('en', {});
			}
		}
		loaded = true;
	});
</script>

{#if loaded}
	{@render props.children()}
{/if}
