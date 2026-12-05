import { defineConfig } from 'vite';

// The demo SPA lives in ./demo and imports the library straight from ./src,
// so the site always exercises the current source instead of a stale bundle.
export default defineConfig({
  root: 'demo',
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2020',
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    fs: {
      allow: ['..'],
    },
  },
});
