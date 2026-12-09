// Nuxt 4 en modo SPA (CVC-69): misma app que con Vite. El SSR se activa por ruta en CVC-72.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-09',
  srcDir: 'app/',
  ssr: false,
  devtools: { enabled: false },
  telemetry: false,

  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  css: ['@/style.css'],
  // style.css ya trae las directivas @tailwind: el módulo no inyecta otra hoja.
  tailwindcss: { cssPath: false, exposeConfig: false, viewer: false },

  // Los componentes se importan explícitamente con @/ (convención del repo), sin registro automático.
  components: { dirs: [] },
  // Los unit tests y su setup viven junto al código, pero no forman parte de la app.
  ignore: ['**/*.spec.ts', 'test/**'],

  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'Card Value Collection',
      meta: [
        { charset: 'UTF-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        { name: 'theme-color', content: '#FFFFFF' },
        {
          name: 'description',
          content: 'Card Value Collection: guía de precios de cartas de fútbol, ventas reales, población y seguimiento de tu colección.',
        },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&display=swap',
        },
      ],
    },
  },

  devServer: { host: '0.0.0.0', port: 5173 },
  vite: { server: { allowedHosts: true } },

  typescript: {
    strict: true,
    tsConfig: {
      compilerOptions: {
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,
      },
    },
  },
})
