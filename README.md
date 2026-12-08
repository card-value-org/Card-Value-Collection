# Card Value Collection

Aplicación web para coleccionistas de cartas (guía de precios, seguimiento y valor de colección). Actualmente se encuentra en etapa **frontend-only** con datos mock en memoria.

## Stack

- **Vue 3** (Composition API + `<script setup lang="ts">`)
- **Vite** + **TypeScript**
- **Tailwind CSS v3**
- **Pinia** para preferencias globales y **Vue Router** para navegación
- **Lucide Icons** (`lucide-vue-next`)

## Requisitos

- **Node.js `22.22.2`** (definido en [`.nvmrc`](.nvmrc))
- **npm**

## Instalación y uso local

```bash
git clone https://github.com/card-value-org/Card-Value-Collection.git
cd Card-Value-Collection
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

## Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Levanta el servidor de desarrollo Vite |
| `npm run typecheck` | Ejecuta el chequeo estricto de tipos (`vue-tsc --noEmit`) |
| `npm run build` | Verifica tipos y genera el build de producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm run test` | Corre los unit tests una vez (Vitest + Vue Test Utils + jsdom) |
| `npm run test:watch` | Unit tests en modo watch mientras se programa |
| `npm run test:e2e:install` | Descarga Chromium para Playwright (solo la primera vez) |
| `npm run test:e2e` | Hace el build, lo levanta en `http://localhost:4173` y corre los E2E en escritorio (1440px) y móvil (390px) |

## Tests

- **Unit:** archivos `*.spec.ts` al lado del código que prueban (`src/composables/`, `src/stores/`, `src/components/base/`). La configuración está en `vitest.config.ts` y el setup común en `src/test/setup.ts`.
- **E2E:** flujos punta a punta en `e2e/*.spec.ts`. La configuración está en `playwright.config.ts`.
- **CI:** cada PR a `main` corre typecheck, unit tests, build y E2E en GitHub Actions.

## Estructura del proyecto

```text
public/cards/           # Imágenes estáticas de cartas
e2e/                    # Tests punta a punta (Playwright)
src/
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
├── i18n/               # Diccionarios de traducción (es, en, fr, pt, ja, zh)
├── router/             # Rutas de la aplicación
├── stores/             # Estado global Pinia (preferencias, filtros de Mercado, sesión, colección, checklists, radar, dashboard y toasts)
├── test/               # Setup común de los unit tests (Pinia, localStorage y polyfills de jsdom)
├── types/              # Interfaces y tipos TypeScript compartidos
├── views/              # Pantallas de la aplicación
├── App.vue             # Shell con RouterView
└── main.ts             # Punto de entrada
docs/PROJECT_PLAN.md    # Plan, fases y decisiones del proyecto
```
