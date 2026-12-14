// Nuxt 4 en modo SPA (CVC-69): misma app que con Vite. El SSR se activa por ruta en CVC-72.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-09',
  srcDir: 'app/',
  ssr: false,
  devtools: { enabled: false },
  telemetry: false,

  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', '@nuxtjs/i18n'],
  css: ['@/style.css'],
  // style.css ya trae las directivas @tailwind: el módulo no inyecta otra hoja.
  tailwindcss: { cssPath: false, exposeConfig: false, viewer: false },

  // i18n (CVC-71): español sin prefijo (/mercado) y el resto con prefijo (/en/mercado).
  // Los diccionarios de app/i18n/ se cargan solo cuando se usa ese idioma.
  i18n: {
    restructureDir: 'app',
    langDir: 'i18n',
    defaultLocale: 'es',
    strategy: 'prefix_except_default',
    locales: [
      { code: 'es', language: 'es-ES', name: 'Español', file: 'es.ts' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.ts' },
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.ts' },
      { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.ts' },
      { code: 'ja', language: 'ja-JP', name: '日本語', file: 'ja.ts' },
      { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.ts' },
    ],
    // Sin detección por idioma del navegador: se entra en español salvo que el usuario haya elegido otro
    // (cookie cvc-locale, ver app/middleware/locale-preference.global.ts).
    detectBrowserLanguage: false,
    // URL absoluta de los <link hreflang>. En producción se pisa con NUXT_PUBLIC_I18N_BASE_URL (ver .env.example).
    baseUrl: 'http://localhost:5173',
  },

  // Los componentes y composables se importan explícitamente con @/ (convención del repo), sin registro automático.
  components: { dirs: [] },
  imports: { scan: false },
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
