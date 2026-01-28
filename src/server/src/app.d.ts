// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

// Svelte 5 Runes type declarations for TypeScript
declare module 'svelte' {
	export function $state<T>(initialValue?: T): T;
	export function $state<T>(): T | undefined;
	export function $derived<T>(fn: () => T): T;
	export function $effect(fn: () => void | (() => void)): void;
	export function $effect(fn: () => Promise<void> | void | (() => void)): void;
	export function $effect(preventRun: 'pre'): (fn: () => void | (() => void)) => void;
	export function $props<T>(): T;
	export function $bindable<T>(value?: T): T;
	export function $inspect<T>(...values: T[]): void;
	export function $host(): HTMLElement;
}

export {};
