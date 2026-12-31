import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { THEME_BOOT_SCRIPT } from '@kolkrabbi/kol-framework/src/theme.js'
import { devFavicon, headApp, loaderApp } from '@kolkrabbi/kol-framework/vite'

// The stored mode, stamped before the first paint. With nothing stored, the page's own `data-theme="dark"` stays.
const themeBoot = {
  name: 'kol-theme-boot',
  transformIndexHtml: (html) => html.replace(/<!-- kol-theme-boot[^>]*-->/, `<script>${THEME_BOOT_SCRIPT}</script>`),
}

// Every KOL package ships raw source (JSX and import.meta.glob), so none of them is prebundled: a prebundled
// importer of kol-icons can carry a broken copy of the icon loader. A new KOL package joins this list.
const KOL = [
  '@kolkrabbi/kol-component',
  '@kolkrabbi/kol-dashboards',
  '@kolkrabbi/kol-database',
  '@kolkrabbi/kol-framework',
  '@kolkrabbi/kol-growth',
  '@kolkrabbi/kol-icons',
  '@kolkrabbi/kol-markdown',
  '@kolkrabbi/kol-search',
  '@kolkrabbi/kol-shell',
  '@kolkrabbi/kol-theme',
]

export default defineConfig({
  plugins: [headApp({ name: 'Chess', icon: '/touch-icons', manifest: { description: 'Chess in the browser. An engine, 27,200 games and a trained opponent.' } }), devFavicon({ label: 'Ch' }), themeBoot, loaderApp({ graphic: 'public/svg/wordmark.svg', size: 166 }), react(), tailwindcss()],
  base: '/',
  server: { port: 5219, host: true },
  build: { outDir: 'dist', emptyOutDir: true },
  resolve: {
    // One copy of each. dedupe and not alias, which breaks the exports maps.
    dedupe: ['react', 'react-dom', ...KOL],
  },
  optimizeDeps: {
    // onnxruntime-web and duckdb-wasm load their own wasm and workers, which a prebundle would rewrite.
    exclude: [...KOL, 'onnxruntime-web', '@duckdb/duckdb-wasm'],
    // CommonJS under an excluded package has to be prebundled by name, or the dev server hands it out raw.
    include: [
      '@kolkrabbi/kol-component > react-syntax-highlighter',
      '@kolkrabbi/kol-component > embla-carousel-react',
      '@kolkrabbi/kol-framework > react-markdown',
    ],
  },
})
