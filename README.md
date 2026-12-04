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
│   ├── home/           # Secciones de la pantalla de Inicio (hero, vitrina, ventas)
│   └── layout/         # Estructura general (nav superior y ticker de mercado)
├── composables/        # Lógica reactiva reutilizable
├── data/               # Datos mock temporales
├── i18n/               # Diccionarios de traducción (es, en, fr)
├── router/             # Rutas de la aplicación
├── stores/             # Estado global Pinia (preferencias y filtros de Mercado)
├── types/              # Interfaces y tipos TypeScript compartidos
├── views/              # Pantallas de la aplicación
├── App.vue             # Shell con RouterView
└── main.ts             # Punto de entrada
docs/PROJECT_PLAN.md    # Plan, fases y decisiones del proyecto
```


<img width="1901" height="932" alt="image" src="https://github.com/user-attachments/assets/9c213881-e2ec-4802-8593-aa109325bca8" />


<img width="1828" height="847" alt="image" src="https://github.com/user-attachments/assets/2137ad60-2f5b-4ea0-a6ec-e47e486854f2" />


<img width="1880" height="857" alt="image" src="https://github.com/user-attachments/assets/3a12b86d-d473-483f-afcb-71cf86989226" />


