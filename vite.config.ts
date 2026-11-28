import { defineConfig } from 'vite';

// Relative base so the built app works from any folder (GitHub Pages, a subpath, or a static host).
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
});
