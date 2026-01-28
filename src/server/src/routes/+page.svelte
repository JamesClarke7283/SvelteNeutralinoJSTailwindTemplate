<script lang="ts">
	import { onMount } from 'svelte';
	import { isNeutralino, getSystemInfo } from '$lib/neutralino';

	// Neutralino state
	let systemInfo: Awaited<ReturnType<typeof getSystemInfo>> = $state(null);
	let isNative = $state(false);

	// Counter state using Svelte 5 runes
	let count = $state(0);

	onMount(async () => {
		isNative = isNeutralino();
		if (isNative) {
			systemInfo = await getSystemInfo();
		}
	});

	function increment() {
		count++;
	}

	function decrement() {
		count--;
	}

	function reset() {
		count = 0;
	}
</script>

<div class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-8">
	<div class="max-w-4xl mx-auto">
		<header class="text-center mb-12">
			<h1 class="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400">
				Svelte 5 Counter Demo
			</h1>
			<p class="text-xl text-slate-300">
				Showcasing Svelte 5 runes with Tailwind CSS
			</p>
		</header>

		<!-- Counter Section -->
		<div class="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-12 border border-slate-700 mb-8">
			<div class="flex flex-col items-center">
				<h2 class="text-2xl font-semibold mb-8 text-cyan-400">Counter</h2>
				
				<div class="flex items-center gap-6">
					<!-- Minus Button -->
					<button
						onclick={decrement}
						class="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-red-500 to-orange-500 rounded-full font-bold text-2xl
						       hover:from-red-400 hover:to-orange-400 hover:scale-110 active:scale-95 transition-all shadow-lg shadow-red-500/25"
						aria-label="Decrement"
					>
						−
					</button>

					<!-- Number Display -->
					<div class="w-32 h-32 flex items-center justify-center bg-slate-900/80 rounded-2xl border-2 border-slate-600 shadow-inner">
						<span class="text-6xl font-bold tabular-nums" class:text-green-400={count > 0} class:text-red-400={count < 0} class:text-white={count === 0}>
							{count}
						</span>
					</div>

					<!-- Plus Button -->
					<button
						onclick={increment}
						class="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-green-500 to-emerald-500 rounded-full font-bold text-2xl
						       hover:from-green-400 hover:to-emerald-400 hover:scale-110 active:scale-95 transition-all shadow-lg shadow-green-500/25"
						aria-label="Increment"
					>
						+
					</button>
				</div>

				<!-- Reset Button -->
				<button
					onclick={reset}
					class="mt-8 px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-medium transition-colors text-sm"
				>
					Reset Counter
				</button>
			</div>
		</div>

		<div class="grid gap-6 md:grid-cols-2">
			<!-- Environment Status Card -->
			<div class="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
				<h2 class="text-xl font-semibold mb-4 text-purple-400">Environment</h2>
				<div class="space-y-2">
					<p class="flex items-center gap-2">
						<span class="w-3 h-3 rounded-full" class:bg-green-500={isNative} class:bg-red-500={!isNative}></span>
						<span>Neutralino: {isNative ? 'Active' : 'Not detected'}</span>
					</p>
					<p class="text-sm text-slate-400">
						{isNative ? 'Running as native desktop app' : 'Running in browser mode'}
					</p>
				</div>
			</div>

			<!-- System Info Card -->
			{#if systemInfo}
				<div class="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700">
					<h2 class="text-xl font-semibold mb-4 text-pink-400">System Info</h2>
					<div class="space-y-2 text-sm">
						<p><span class="text-slate-400">OS:</span> {systemInfo.os.name} {systemInfo.os.version}</p>
						<p><span class="text-slate-400">Architecture:</span> {systemInfo.arch}</p>
						<p><span class="text-slate-400">Memory:</span> {Math.round(systemInfo.memory.available / 1024 / 1024)} MB available</p>
					</div>
				</div>
			{:else if isNative}
				<div class="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 flex items-center justify-center">
					<p class="text-slate-400">Loading system info...</p>
				</div>
			{/if}
		</div>

		<footer class="mt-12 text-center text-slate-500 text-sm">
			<p>
				Built with 
				<a href="https://svelte.dev" class="text-orange-400 hover:underline">Svelte 5</a>,
				<a href="https://neutralino.js.org" class="text-yellow-400 hover:underline">NeutralinoJS</a>, and
				<a href="https://tailwindcss.com" class="text-cyan-400 hover:underline">Tailwind CSS</a>
			</p>
		</footer>
	</div>
</div>
