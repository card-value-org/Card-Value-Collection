import { cards } from './app/data/cards'
import { privateRouteRules } from './app/utils/routeRules'

const locales = [
  { code: 'es', language: 'es-ES', name: 'Español', file: 'es.ts' },
  { code: 'en', language: 'en-US', name: 'English', file: 'en.ts' },
  { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.ts' },
  { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.ts' },
  { code: 'ja', language: 'ja-JP', name: '日本語', file: 'ja.ts' },
  { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.ts' },
]
const defaultLocale = 'es'

// SSR por ruta (CVC-72): las páginas públicas llegan con el contenido en el HTML; las privadas funcionan como SPA.
export default defineNuxtConfig({
  compatibilityDate: '2026-12-09',
  srcDir: 'app/',
  ssr: true,
  devtools: { enabled: false },
  telemetry: false,

  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt', '@nuxtjs/i18n', '@nuxtjs/robots', '@nuxtjs/sitemap'],
  css: ['@/style.css'],
  // style.css ya trae las directivas @tailwind: el módulo no inyecta otra hoja.
  tailwindcss: { cssPath: false, exposeConfig: false, viewer: false },

  // i18n (CVC-71): español sin prefijo (/mercado) y el resto con prefijo (/en/mercado).
  // Los diccionarios de app/i18n/ se cargan solo cuando se usa ese idioma.
  i18n: {
    restructureDir: 'app',
    langDir: 'i18n',
    defaultLocale,
    strategy: 'prefix_except_default',
    locales,
    // Sin detección por idioma del navegador: se entra en español salvo que el usuario haya elegido otro
    // (cookie cvc-locale, ver app/middleware/locale-preference.global.ts).
    detectBrowserLanguage: false,
    // URL absoluta de los <link hreflang>. En producción se pisa con NUXT_PUBLIC_I18N_BASE_URL (ver .env.example).
    baseUrl: 'http://localhost:5173',
  },

  // Valores por entorno: Nuxt los pisa con las variables NUXT_PUBLIC_* al arrancar (ver .env.example).
  // apiBase: URL base de la API del backend (Fase 2); vacía mientras la app usa datos mock.
  runtimeConfig: { public: { apiBase: '' } },

  // URL pública y nombre del sitio para el sitemap, robots y datos estructurados. En producción: NUXT_SITE_URL.
  site: { url: 'http://localhost:5173', name: 'KINGS CARDSAPP' },

  // Cuando haya API, las públicas pueden cachearse por ruta, ej. '/cards/**': { swr: 3600 } (HTML regenerado cada hora).
  // Rutas privadas (app/utils/routeRules.ts): modo SPA y noindex en los 6 idiomas (/coleccion, /en/coleccion…).
  routeRules: privateRouteRules(
    locales.map(({ code }) => code),
    defaultLocale,
  ),

  // Un solo /sitemap.xml con cada página pública en los 6 idiomas (hreflang); las privadas quedan fuera por el noindex.
  sitemap: {
    sitemaps: false,
    urls: () => cards.map((card) => ({ loc: `/cards/${card.id}`, _i18nTransform: true })),
  },

  // Los componentes y composables se importan explícitamente con @/ (convención del repo), sin registro automático.
  components: { dirs: [] },
  imports: { scan: false },
  // Los unit tests y su setup viven junto al código, pero no forman parte de la app.
  ignore: ['**/*.spec.ts', 'test/**'],

  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'KINGS CARDSAPP',
      meta: [
        { charset: 'UTF-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        { name: 'theme-color', content: '#FFFFFF' },
        {
          name: 'description',
          content: 'Kings CardsApp: guía de precios de cartas de fútbol, ventas reales, población y seguimiento de tu colección.',
        },
      ],
      link: [
        // Íconos (CVC-77): el SVG para navegadores modernos, los PNG de respaldo, Apple y el manifest para instalar la app.
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/favicon-64.png' },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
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
    // nuxt.config importa los datos de las cartas (sitemap), que usan el alias @/.
    nodeTsConfig: { compilerOptions: { paths: { '@/*': ['../app/*'] } } },
    tsConfig: {
      compilerOptions: {
        noUnusedLocals: true,
        noUnusedParameters: true,
        noFallthroughCasesInSwitch: true,
      },
    },
  },
})
