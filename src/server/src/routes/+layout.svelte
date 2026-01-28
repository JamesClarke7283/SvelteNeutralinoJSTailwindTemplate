<script lang="ts">
	import { onMount } from 'svelte';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	import { neutralinoStore, isNeutralino } from '$lib/neutralino';

	let { children } = $props();

	onMount(() => {
		// Initialize Neutralino if running in Neutralino environment
		if (isNeutralino()) {
			neutralinoStore.init();
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	{#if typeof window !== 'undefined' && 'NL_APPID' in window}
		<script src="/resources/js/neutralino.js"></script>
	{/if}
</svelte:head>

{@render children()}
