import { cards } from './app/data/cards'

const locales = [
  { code: 'es', language: 'es-ES', name: 'Español', file: 'es.ts' },
  { code: 'en', language: 'en-US', name: 'English', file: 'en.ts' },
  { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.ts' },
  { code: 'pt', language: 'pt-BR', name: 'Português', file: 'pt.ts' },
  { code: 'ja', language: 'ja-JP', name: '日本語', file: 'ja.ts' },
  { code: 'zh', language: 'zh-CN', name: '中文', file: 'zh.ts' },
]
const defaultLocale = 'es'

// Rutas privadas (datos del usuario): sin SSR (modo SPA) y con noindex, en los 6 idiomas (/coleccion, /en/coleccion…).
const privatePaths = ['/coleccion', '/radar', '/comparar']
const localePrefixes = locales.map(({ code }) => (code === defaultLocale ? '' : `/${code}`))
const privateRouteRules = Object.fromEntries(
  localePrefixes.flatMap((prefix) => privatePaths.map((path) => [`${prefix}${path}`, { ssr: false, robots: false }])),
)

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

  // URL pública y nombre del sitio para el sitemap, robots y datos estructurados. En producción: NUXT_SITE_URL.
  site: { url: 'http://localhost:5173', name: 'KINGS CARDSAPP' },

  // Cuando haya API, las públicas pueden cachearse por ruta, ej. '/cards/**': { swr: 3600 } (HTML regenerado cada hora).
  routeRules: privateRouteRules,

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
