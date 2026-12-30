import { defineConfig } from 'vite';
import { resolve } from 'node:path';

/* The two already-public companion routes keep their existing implementation. */
export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'legacy-dist',
    emptyOutDir: true,
    rollupOptions: { input: { game: resolve('game.html'), prep: resolve('prep.html') } },
    assetsDir: 'assets',
    cssCodeSplit: true,
  },
  assetsInclude: ['**/*.pdf','**/*.mp4','**/*.vtt'],
  envPrefix: 'VITE_',
  define: { __APP_VERSION__: JSON.stringify(process.env.npm_package_version || '1.0.0') },
});
