/**
 * NeutralinoJS Client Integration for SvelteKit
 * 
 * This module provides integration between SvelteKit and NeutralinoJS,
 * enabling native API access when running as a desktop application.
 */

import { browser } from '$app/environment';
import { writable, derived, type Readable } from 'svelte/store';

// Types for Neutralino API
interface NeutralinoApp {
	getConfig: () => Promise<Record<string, unknown>>;
	close: () => Promise<void>;
	restart: () => Promise<void>;
}

interface NeutralinoOS {
	execCommand: (command: string, options?: { background?: boolean }) => Promise<{ stdOut?: string; stdErr?: string; pid?: number }>;
	saveFile: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }) => Promise<{ selectedEntry?: string; canceled?: boolean }>;
	openFile: (options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[]; multiSelections?: boolean }) => Promise<{ selectedEntries?: string[]; canceled?: boolean }>;
	showFolderDialog: (options?: { defaultPath?: string }) => Promise<{ selectedEntry?: string; canceled?: boolean }>;
	showNotification: (title: string, content: string, icon?: string) => Promise<void>;
	showMessageBox: (title: string, content: string, choice?: string, icon?: string) => Promise<string>;
}

interface NeutralinoFilesystem {
	createDirectory: (path: string) => Promise<void>;
	remove: (path: string) => Promise<void>;
	writeFile: (path: string, data: string) => Promise<void>;
	readFile: (path: string) => Promise<string>;
	readDirectory: (path: string) => Promise<{ entry: string; type: string }[]>;
}

interface NeutralinoStorage {
	setData: (key: string, data: string) => Promise<void>;
	getData: (key: string) => Promise<string>;
}

interface NeutralinoComputer {
	getMemoryInfo: () => Promise<{ total: number; available: number; virtualTotal: number; virtualAvailable: number }>;
	getArch: () => Promise<string>;
	getKernelInfo: () => Promise<{ variant: string; version: string }>;
	getOSInfo: () => Promise<{ name: string; description: string; version: string }>;
	getCPUInfo: () => Promise<{ vendor: string; model: string; frequency: number; architecture: string; logicalThreads: number; physicalCores: number }>;
}

interface NeutralinoAPI {
	app: NeutralinoApp;
	os: NeutralinoOS;
	filesystem: NeutralinoFilesystem;
	storage: NeutralinoStorage;
	computer: NeutralinoComputer;
	init: () => Promise<void>;
}

// Store to track Neutralino initialization state
interface NeutralinoState {
	isReady: boolean;
	isInitialized: boolean;
	error: Error | null;
}

function createNeutralinoStore() {
	const { subscribe, set, update } = writable<NeutralinoState>({
		isReady: false,
		isInitialized: false,
		error: null
	});

	let nl: NeutralinoAPI | null = null;

	return {
		subscribe,
		init: async () => {
			if (!browser) {
				update(state => ({ ...state, isReady: false, isInitialized: true }));
				return;
			}

			try {
				// Check if running in Neutralino environment
				if (typeof window === 'undefined' || !('NL_APPID' in window)) {
					update(state => ({ ...state, isReady: false, isInitialized: true }));
					return;
				}

				// Dynamically import Neutralino to avoid SSR issues
				const neutralino = await import('@neutralinojs/lib');
				nl = (neutralino.default || neutralino) as unknown as NeutralinoAPI;

				// Initialize Neutralino
				if (nl && typeof nl.init === 'function') {
					await nl.init();
				}

				update(state => ({ ...state, isReady: true, isInitialized: true }));
			} catch (err) {
				update(state => ({
					...state,
					isReady: false,
					isInitialized: true,
					error: err instanceof Error ? err : new Error(String(err))
				}));
			}
		},
		getAPI: () => nl,
		reset: () => {
			nl = null;
			set({ isReady: false, isInitialized: false, error: null });
		}
	};
}

export const neutralinoStore = createNeutralinoStore();

// Derived store to check if running in Neutralino environment
export const isNeutralinoEnvironment: Readable<boolean> = derived(
	neutralinoStore,
	$state => $state.isReady
);

// Utility function to check if Neutralino is available
export function isNeutralino(): boolean {
	if (!browser) return false;
	return typeof window !== 'undefined' && 'NL_APPID' in window;
}

// Helper to get Neutralino API with type safety
export function getNeutralinoAPI(): NeutralinoAPI | null {
	return neutralinoStore.getAPI();
}

// Safe wrapper for Neutralino API calls
export async function withNeutralino<T>(
	callback: (api: NeutralinoAPI) => Promise<T>
): Promise<T | null> {
	const api = getNeutralinoAPI();
	if (!api) {
		console.warn('Neutralino API not available');
		return null;
	}
	try {
		return await callback(api);
	} catch (error) {
		console.error('Neutralino API error:', error);
		throw error;
	}
}

// App lifecycle functions
export async function closeApp(): Promise<void> {
	await withNeutralino(async (api) => {
		await api.app.close();
	});
}

export async function restartApp(): Promise<void> {
	await withNeutralino(async (api) => {
		await api.app.restart();
	});
}

// Storage helpers
export async function setStorageItem(key: string, value: unknown): Promise<void> {
	await withNeutralino(async (api) => {
		await api.storage.setData(key, JSON.stringify(value));
	});
}

export async function getStorageItem<T>(key: string): Promise<T | null> {
	const result = await withNeutralino(async (api) => {
		const data = await api.storage.getData(key);
		return JSON.parse(data) as T;
	});
	return result ?? null;
}

// File system helpers
export async function readTextFile(path: string): Promise<string | null> {
	return withNeutralino(async (api) => {
		return await api.filesystem.readFile(path);
	}) ?? null;
}

export async function writeTextFile(path: string, content: string): Promise<void> {
	await withNeutralino(async (api) => {
		await api.filesystem.writeFile(path, content);
	});
}

// OS helpers
export async function showNotification(title: string, content: string): Promise<void> {
	await withNeutralino(async (api) => {
		await api.os.showNotification(title, content);
	});
}

export async function showMessageBox(
	title: string,
	content: string,
	choice?: string,
	icon?: string
): Promise<string | null> {
	return withNeutralino(async (api) => {
		return await api.os.showMessageBox(title, content, choice, icon);
	}) ?? null;
}

export async function selectFile(
	options?: { filters?: { name: string; extensions: string[] }[]; multiple?: boolean }
): Promise<string[] | null> {
	return withNeutralino(async (api) => {
		const result = await api.os.openFile({
			filters: options?.filters,
			multiSelections: options?.multiple
		});
		return result.selectedEntries ?? null;
	}) ?? null;
}

export async function saveFile(
	options?: { defaultPath?: string; filters?: { name: string; extensions: string[] }[] }
): Promise<string | null> {
	return withNeutralino(async (api) => {
		const result = await api.os.saveFile({
			defaultPath: options?.defaultPath,
			filters: options?.filters
		});
		return result.selectedEntry ?? null;
	}) ?? null;
}

// System info helpers
export async function getSystemInfo(): Promise<{
	os: { name: string; description: string; version: string };
	arch: string;
	memory: { total: number; available: number };
} | null> {
	return withNeutralino(async (api) => {
		const [osInfo, arch, memoryInfo] = await Promise.all([
			api.computer.getOSInfo(),
			api.computer.getArch(),
			api.computer.getMemoryInfo()
		]);
		return {
			os: osInfo,
			arch,
			memory: { total: memoryInfo.total, available: memoryInfo.available }
		};
	}) ?? null;
}