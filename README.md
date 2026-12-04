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
│   └── layout/         # Estructura general (nav superior y ticker de mercado)
├── composables/        # Lógica reactiva reutilizable
├── data/               # Datos mock temporales
├── i18n/               # Diccionarios de traducción (es, en, fr)
├── router/             # Rutas de la aplicación
├── stores/             # Preferencias globales persistidas localmente
├── types/              # Interfaces y tipos TypeScript compartidos
├── views/              # Pantallas de la aplicación
├── App.vue             # Shell con RouterView
└── main.ts             # Punto de entrada
docs/PROJECT_PLAN.md    # Plan, fases y decisiones del proyecto
```

<img width="1893" height="924" alt="image" src="https://github.com/user-attachments/assets/9a109fde-a11e-4296-990e-9532d67b5bcd" />



<img width="1914" height="912" alt="image" src="https://github.com/user-attachments/assets/97bcb753-f3d2-4172-97d2-ec2a6da0f77d" />


<img width="1906" height="909" alt="image" src="https://github.com/user-attachments/assets/9233a9fc-292a-42d3-8e6b-58dcfa8a2bf4" />
