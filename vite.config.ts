import { defineConfig } from 'vite';

// Relative base so the build works under any GitHub Pages repo name.
export default defineConfig({
  base: './',
  test: { environment: 'node' },
});
