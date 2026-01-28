import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
	plugins: [tailwindcss(), sveltekit()],
	server: {
		host: true,
		port: 5173,
		strictPort: true,
		watch: {
			usePolling: true
		},
		cors: {
			origin: '*',
			methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
			allowedHeaders: ['Content-Type', 'Authorization']
		}
	},
	resolve: {
		alias: {
			$lib: resolve('./src/lib')
		}
	},
	build: {
		outDir: '../client/resources',
		emptyOutDir: true,
		sourcemap: true
	}
});
