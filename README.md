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

## Estructura del proyecto

```text
public/cards/           # Imágenes estáticas de cartas
src/
├── components/
│   ├── base/           # Componentes UI genéricos reutilizables
│   ├── cards/          # Componentes del catálogo y guía de precios
│   ├── checklists/     # Progreso, filtros y filas de Sets & Checklists
│   ├── collection/     # KPIs, tabs, listado, formularios (fotos, lotes, masivo) de Mi Colección
│   ├── compare/        # Selectores, columnas y gráfico del Comparador
│   ├── home/           # Secciones de la pantalla de Inicio (hero, vitrina, ventas)
│   ├── layout/         # Estructura general (nav superior, barra inferior móvil y ticker)
│   ├── radar/          # Alertas de precio objetivo y subastas activas del Radar
│   └── search/         # Buscador Universal (modal global, Ctrl+K: texto, certificado y foto)
├── composables/        # Lógica reactiva reutilizable
├── data/               # Datos mock temporales
├── i18n/               # Diccionarios de traducción (es, en, fr, pt, ja, zh)
├── router/             # Rutas de la aplicación
├── stores/             # Estado global Pinia (preferencias, filtros de Mercado, colección, checklists, radar y toasts)
├── types/              # Interfaces y tipos TypeScript compartidos
├── views/              # Pantallas de la aplicación
├── App.vue             # Shell con RouterView
└── main.ts             # Punto de entrada
docs/PROJECT_PLAN.md    # Plan, fases y decisiones del proyecto
```
