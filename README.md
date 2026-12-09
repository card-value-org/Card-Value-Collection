# KINGS CARDSAPP

Aplicación web para coleccionistas de cartas (guía de precios, seguimiento y valor de colección). Actualmente se encuentra en etapa **frontend-only** con datos mock en memoria.

## Stack

- **Nuxt 4** con SSR por ruta (públicas renderizadas en el servidor, privadas en modo SPA) sobre **Vue 3** (Composition API + `<script setup lang="ts">`)
- **TypeScript**
- **Tailwind CSS v3**
- **Pinia** (`@pinia/nuxt`) para el estado global y rutas por archivo en `app/pages/`
- **@nuxtjs/i18n**: 6 idiomas con URL propia (español sin prefijo, `/en/...`, `/fr/...`, `/pt/...`, `/ja/...`, `/zh/...`)
- **Lucide Icons** (`lucide-vue-next`)

## Requisitos

- **Node.js `22.22.3`** (definido en [`.nvmrc`](.nvmrc))
- **npm**

## Instalación y uso local

```bash
git clone https://github.com/card-value-org/Card-Value-Collection.git
cd Card-Value-Collection
nvm use            # opcional: toma la versión de Node de .nvmrc
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`. Para desarrollar no hace falta un `.env`.

## Build de producción y variables de entorno

```bash
npm run build      # genera .output/
npm run preview    # sirve ese build en http://localhost:3000
```

En producción el build se ejecuta con `node .output/server/index.mjs`. Las variables `NUXT_SITE_URL`, `NUXT_PUBLIC_I18N_BASE_URL` y `NUXT_PUBLIC_API_BASE` se explican en [`.env.example`](.env.example) y se cargan en el hosting, nunca en el repo. Las opciones de hosting y el paso a paso están en [`docs/RUNBOOKS.md`](docs/RUNBOOKS.md) §8.

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo de Nuxt |
| `npm run typecheck` | Ejecuta el chequeo estricto de tipos (`nuxt typecheck`) |
| `npm run build` | Genera el build de producción en `.output/` (`nuxt build`) |
| `npm run preview` | Sirve el build de producción en `http://localhost:3000` (`nuxt preview`; otro puerto con `PORT`) |
| `npm run test` | Corre los unit tests una vez (Vitest + Vue Test Utils + jsdom) |
| `npm run test:watch` | Unit tests en modo watch mientras se programa |
| `npm run test:e2e:install` | Descarga Chromium para Playwright (solo la primera vez) |
| `npm run test:e2e` | Hace el build, lo levanta en `http://localhost:4173` y corre los E2E en escritorio (1440px) y móvil (390px) |

## Tests

- **Unit:** archivos `*.spec.ts` al lado del código que prueban (`app/composables/`, `app/stores/`, `app/components/base/`). La configuración está en `vitest.config.ts` y el setup común en `app/test/setup.ts`.
- **E2E:** flujos punta a punta en `e2e/*.spec.ts`, sobre el build de Nuxt. `e2e/fixtures.ts` espera a que termine la hidratación; `e2e/seo.spec.ts` revisa el HTML del servidor y `e2e/migration.spec.ts` los 6 idiomas, errores de consola e hidratación, scroll e /Inicio en 1440×760. La configuración está en `playwright.config.ts`.
- **CI:** cada PR a `main` corre typecheck, unit tests, build y E2E en GitHub Actions.

## Estructura del proyecto

```text
public/cards/           # Imágenes estáticas de cartas
e2e/                    # Tests punta a punta (Playwright)
app/
├── components/
│   ├── auth/           # Modal de Login / Registro (Google, Outlook, Email) y modo Invitado
│   ├── base/           # Componentes UI genéricos reutilizables (dropdown, monto, marco de gráficos, carrusel)
│   ├── cards/          # Componentes del catálogo y guía de precios
│   ├── checklists/     # Progreso, filtros y filas de Sets & Checklists
│   ├── collection/     # Resumen, tabs, galería/lista y formularios (fotos, lotes, masivo) de Mi Colección
│   ├── compare/        # Buscador de piezas, columnas y gráficos del Comparador
│   ├── home/           # Secciones de la pantalla de Inicio (hero, vitrina, ventas)
│   ├── layout/         # Estructura general (nav de 2 niveles, menú lateral, preferencias, cuenta, barra inferior móvil y ticker)
│   ├── radar/          # Dashboard del Radar: widgets de alertas, subastas, watchlist y colección
│   └── search/         # Buscador Universal (modal global, Ctrl+K: texto, certificado y foto)
├── composables/        # Lógica reactiva reutilizable
├── data/               # Datos mock temporales
├── i18n/               # Diccionarios de traducción (es, en, fr, pt, ja, zh), cargados por @nuxtjs/i18n
├── stores/             # Estado global Pinia (preferencias, filtros de Mercado, sesión, colección, checklists, radar, dashboard y toasts)
├── test/               # Setup común de los unit tests (Pinia, localStorage, cookies, polyfills de jsdom y reemplazo de `#app`)
├── types/              # Interfaces y tipos TypeScript compartidos
├── utils/              # Funciones sin estado que también usa nuxt.config.ts (rutas privadas por idioma)
├── layouts/            # default.vue: shell con nav, Buscador Universal, login, toasts y SEO por idioma (lang, hreflang)
├── middleware/         # locale-preference.global.ts: lleva / a la portada del idioma elegido
├── pages/              # Una ruta por archivo (/, /mercado, /coleccion, /checklists, /radar, /comparar, /cards/[id]); en otros idiomas con prefijo (/en/mercado)
├── app.vue             # Raíz: NuxtLayout + NuxtPage
├── error.vue           # Página de error (404 y genérico) traducida
└── router.options.ts   # Scroll al navegar entre páginas
nuxt.config.ts          # Config de Nuxt (SSR por ruta, head, runtimeConfig, módulos Tailwind, Pinia, i18n, sitemap y robots, puerto 5173)
vitest.config.ts        # Config de los unit tests (alias @/ y reemplazo de #app)
playwright.config.ts    # Config de los E2E (build de Nuxt en el puerto 4173, escritorio y móvil)
.env.example            # Nombres de las variables de entorno (sin valores): NUXT_SITE_URL, NUXT_PUBLIC_I18N_BASE_URL y NUXT_PUBLIC_API_BASE
docs/PROJECT_PLAN.md    # Plan, fases y decisiones del proyecto
```
