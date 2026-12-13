import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Unit tests (CVC-46): plugin Vue y alias @/ → app/, con el navegador simulado por jsdom.
// Los componentes usan imports explícitos, así que no hace falta levantar Nuxt para probarlos:
// `#app` apunta a un reemplazo mínimo y los tests corren como si fueran el navegador (`import.meta.client`).
export default defineConfig({
  plugins: [vue()],
  define: {
    'import.meta.client': 'true',
    'import.meta.server': 'false',
  },
  resolve: {
    alias: {
      '#app': fileURLToPath(new URL('./app/test/nuxtApp.ts', import.meta.url)),
      '@': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['app/**/*.spec.ts'],
    setupFiles: ['app/test/setup.ts'],
    restoreMocks: true,
  },
})
