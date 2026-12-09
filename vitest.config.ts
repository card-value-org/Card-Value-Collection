import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Unit tests (CVC-46): plugin Vue y alias @/ → app/, con el navegador simulado por jsdom.
// Los componentes usan imports explícitos, así que no hace falta levantar Nuxt para probarlos.
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./app', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    include: ['app/**/*.spec.ts'],
    setupFiles: ['app/test/setup.ts'],
    restoreMocks: true,
  },
})
