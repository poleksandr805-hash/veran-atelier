import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

// Preload the three Latin font files the hero needs for first paint (hashed names are known only after bundling).
const fontPreload = (): Plugin => ({
  name: 'veran-font-preload', enforce: 'post',
  transformIndexHtml(_html, ctx) {
    if (!ctx.bundle) return [];
    const want = [/cormorant-garamond-latin-300-normal-.*\.woff2$/, /cormorant-garamond-latin-300-italic-.*\.woff2$/, /onest-latin-wght-normal-.*\.woff2$/];
    return Object.keys(ctx.bundle).filter((f) => want.some((r) => r.test(f)))
      .map((f) => ({ tag: 'link', attrs: { rel: 'preload', href: './' + f, as: 'font', type: 'font/woff2', crossorigin: '' }, injectTo: 'head' as const }));
  },
});

// base './' keeps every asset path relative, so the build works at a domain root and in a GitHub Pages sub-directory.
export default defineConfig({
  base: './',
  plugins: [react(), fontPreload()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/three') ? 'three' : id.includes('node_modules/gsap') ? 'gsap' : undefined) } },
  },
  server: { host: '127.0.0.1', port: 5181 },
  preview: { host: '127.0.0.1', port: 4181 },
});
