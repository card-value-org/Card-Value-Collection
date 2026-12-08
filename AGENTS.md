---
asdd_profile: fe
base_branch: main
ticketing:
  system: jira
  ticket_id_pattern: "CVC-<NUMBER>"
---

# AGENTS.md

Instrucciones base para agentes de IA que trabajan en **Card Value Collection**. Estas reglas aplican automáticamente en cada tarea dentro de este repo: el humano no necesita pedirlas ni recordarlas.

**ASDD es obligatorio, siempre y sin excepción.** Al iniciar cualquier tarea, el agente lee y sigue [`ai-workflow/ASDD.md`](ai-workflow/ASDD.md) (fases, gates humanos y loop de auto-verificación), usa el formato de ticket [`ai-workflow/templates/ticket.fe.md`](ai-workflow/templates/ticket.fe.md) y los overlays `.fe.md` de `ai-workflow/skills/`. En este repo ASDD está clonado en `ai-workflow/` (en lugar de `asdd/AP.ASDD.AI-Workflow/`); cualquier referencia a esa ruta equivale a `ai-workflow/`. Frases `Start ASDD` / `Iniciar ASDD` → seguir [`ai-workflow/prompts/bootstrap.md`](ai-workflow/prompts/bootstrap.md).

## Project Overview

**Card Value Collection** es una SPA construida con **Vue 3 + Vite + TypeScript + Tailwind CSS v3** e íconos `lucide-vue-next` orientada a coleccionistas de cartas (precios, seguimiento y valor de colección), inspirada en plataformas existentes pero con identidad y UI/UX propias. Actualmente es **frontend-only** con datos mock en memoria; el backend y la base de datos se diseñarán en fases posteriores (momento en que `asdd_profile` pasará a `mixed`). Es un proyecto de aprendizaje donde el desarrollador es Junior desde nivel 0 y trabaja 100% asistido por IA: explicar el *por qué* de cada cambio de forma clara y simple. Antes de proponer trabajo, leer [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md).

### Comportamiento del agente

- **Respuestas:** claras, breves, concretas y simples. Sin redundancias, relleno ni bloques largos de texto que generen ruido visual o ambigüedad (ver regla #7 de [`ai-workflow/AGENTS.md`](ai-workflow/AGENTS.md)).
- **Ante la duda, consultar:** si algo no está claro o falta información, plantearlo y preguntar al humano. **Nunca suponer**; sí **proponer** opciones con una recomendación.

## Project Layout

- **Alias `@/`:** mapea a `src/` (definido en `vite.config.ts` y `tsconfig.json`). Usar siempre `@/`, nunca imports relativos con `../`.
- **`src/components/base/`:** componentes de UI genéricos y reutilizables sin lógica de negocio (prefijo `Base*`).
- **`src/components/layout/`:** componentes de estructura de página (`AppHeader`, `AppSidebar`).
- **`src/components/search/`:** Buscador Universal (`UniversalSearchModal`), montado una sola vez en `App.vue` y abierto vía `useSearchStore`.
- **`src/components/cards/`:** componentes específicos del dominio de cartas y guía de precios.
- **`src/components/<vista>/`:** secciones propias de una sola vista (ej. `home/` para `HomeView`); si se reutilizan en otra vista, mover a `cards/` o `base/`.
- **`src/data/`:** datos mock temporales; serán reemplazados por llamadas a la API en la fase Backend. No agregar lógica de negocio acá.
- **`src/types/index.ts`:** interfaces y tipos TypeScript compartidos.
- **`src/composables/`:** lógica reactiva reutilizable (`use*.ts`).
- **`public/cards/`:** imágenes estáticas de cartas, referenciadas desde raíz como `/cards/<archivo>.png`.
- **Router y stores:** `src/router/` define las vistas (`src/views/`) y `src/stores/` el estado global Pinia; `src/App.vue` es el shell (nav, `RouterView`, Buscador Universal y toasts).

## Domain Core

- **Grader:** empresa certificadora del estado físico de la carta (`PSA`, `BGS`, o `Raw` cuando no está gradeada).
- **Grade:** calificación numérica asignada por el grader (ej. `PSA 10`, `BGS 9.5`); no existe en cartas `Raw`.
- **Population (Pop):** cantidad total de copias certificadas con ese grado específico (`null` en cartas `Raw`).
- **Last Sold:** último precio registrado de venta pública, expresado en USD.
- **1M % Change:** variación porcentual del precio en los últimos 30 días.
- **Alcance de gradeo:** **no** se construye una aplicación de gradeo; las webs de gradeo se utilizan únicamente como fuente de información.

## Tooling

- **Jira:** proyecto `CVC` en `https://facundodlf.atlassian.net` (tablero Kanban).
- **GitHub:** organización `card-value-org` (`Card-Value-Collection`).
- **Figma:** diseño maestro `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM` (páginas `01 · Design System`, `02 · Desktop App (1440px)`, `03 · Mobile App (390px)`, `04 · Tablet App (768px)`). Cada pantalla existe en **Light** y **Dark Gold** con prototipo clickeable (ver *Design-First Gate*).
- **Documentación:** consultar fuentes oficiales (`vuejs.org`, `vitejs.dev`, `v3.tailwindcss.com`, `typescriptlang.org`) o Context7 MCP cuando esté disponible en la sesión.

## Design-First Gate (Figma → Código)

Regla permanente (vigente desde 2026-12-08). **Figma es la fuente de verdad visual; el código la sigue, nunca al revés.**

1. **Diseño primero:** todo cambio de maquetado/UI del FE (layout, componentes, estados, gráficos, interacciones) se **diseña primero en Figma**, se valida y debe ser **aprobado por al menos 1 de los 2 humanos (Facundo o Franco)**. Recién después se crea/ejecuta el ticket de código. Prohibido codificar un cambio visual no aprobado en Figma.
2. **Figma siempre actualizado:** el Design System (variables/tokens), las pantallas en las **3 resoluciones** (Desktop 1440, Mobile 390, Tablet 768), en **Light y Dark Gold**, y el prototipo (flujos, overlays, tabs, tema, moneda, idioma, Auth/Guest) deben reflejar cómo se verá la app terminada. Si cambia la UI, se actualiza el mismo diseño existente: **no se crea uno paralelo ni se rompe lo ya aprobado**.
3. **Links de Figma obligatorios:** todo ticket `[FE]`/`[CONFIG]` con impacto visual incluye en `## Links to Figma` los **links exactos con `node-id`** de cada pantalla/overlay afectado (en las 3 resoluciones). Un ticket FE sin links de Figma no se asigna ni se empieza.
4. **Orden de trabajo:** cambio pedido → actualizar Figma → aprobación humana → ticket con links → código → PR. Si el código y Figma difieren, se corrige el que no coincida con lo aprobado (por defecto, el código).
5. **Regla de `/Inicio`:** el contenido completo de `/` (Inicio) entra en el viewport de laptop (`1440×760`) **sin scrollbar vertical**; en las otras vistas el scroll es válido.

## Basic Project Commands

**Runtime:** Node.js `22.22.2` (fijado en `.nvmrc` y `package.json` → `engines`).

```bash
npm install        # instala dependencias del proyecto
npm run dev        # levanta Vite dev server en http://localhost:5173
npm run typecheck  # ejecuta vue-tsc --noEmit (chequeo estricto de tipos)
npm run build      # ejecuta vue-tsc -b && vite build (compilación a dist/)
npm run preview    # previsualiza el build de producción
npm run test       # unit tests con Vitest (una corrida); test:watch en modo watch
npm run test:e2e   # E2E con Playwright contra el build (desktop 1440 + mobile 390); la primera vez: npm run test:e2e:install
```

Todavía no hay scripts de linter ni formateador. Los comandos los ejecuta el humano (ver *What NOT to Do*).

## Testing, Automation & CI/CD

La calidad y verificación continua se estructuran en 4 capas automatizables desde CI/CD (GitHub Actions):

- **Unit Tests (`Vitest` + `@vue/test-utils` en FE; runner equivalente en BE):** cobertura de stores Pinia, composables, formatters, utilidades, servicios, DTOs y componentes reutilizables.
- **Test Cases por Acceptance Criteria (AC):** cada ticket deriva sus casos de prueba directamente de sus líneas `Given / When / Then` (incluyendo estados borde: vacío, error, permisos/Guest, validaciones).
- **Integration & E2E / Smoke Automation (`Playwright`):** flujos críticos punta a punta (navegación, búsqueda, Mi Colección, Radar, Comparador, Auth) ejecutables de forma automática contra preview/staging.
- **Pipeline CI/CD (GitHub Actions):** todo PR hacia `main` debe ejecutar de forma automática `typecheck`, `build`, validación de rama/título PR y, una vez configurado el runner, la suite automática de tests (`npm run test`) como gate obligatorio antes del merge.

*(Estado actual: en CI ya corren `typecheck`, los unit tests (`npm run test`), `build` y el job `E2E (Playwright)` (`npm run test:e2e`), desde `CVC-46`. Los unit tests van en `src/**/*.spec.ts`, al lado del código que prueban, con el setup común en `src/test/setup.ts`. Los E2E van en `e2e/*.spec.ts` y buscan por rol y texto visible en español. Toda funcionalidad nueva suma sus tests en el mismo PR. Quedan pendientes `CVC-48` (Fase 2 BE) y `CVC-49` (Fase 3 Prod), ambos en Backlog.)*

## Orquestación de Agentes y Memoria Viva

Para optimizar tiempos, consumo de tokens y consistencia entre sesiones (independiente de si el desarrollador usa **Gemini** o **Claude**):

- **Patrón Orchestrator + Especialistas:**
  - **Orchestrator (`tier: reasoning`):** agente pensador principal. Planifica, valida contra ASDD (`ai-workflow/`), redacta órdenes precisas usando los runbooks probados, **supervisa el resultado del subagente, pide correcciones si algo no cumple y recién ahí aprueba y confirma al humano**. Tiene **libertad para crear o solicitar nuevos subagentes especializados y/o ajustar tiers** según la necesidad de la tarea, y ante dudas, bloqueos, incertidumbre o riesgo de alucinación **consulta al humano presentando opciones claras con una recomendación**.
  - **Subagentes Especialistas (`tier: fast`):** ejecutan tareas acotadas o repetitivas bajo orden explícita del Orchestrator (`jira-ops`, `github-pr-ops`, `qa-browser`, `repo-implementer`, **`security-guardian`**, o nuevos especialistas que el Orchestrator defina).
  - **`security-guardian` (Guardián de Seguridad y Ciberseguridad):** subagente dedicado exclusivamente a probar, auditar y asegurar la seguridad e integridad de toda la app, el código y el repositorio (vulnerabilidades/Dependabot, sanitización/XSS, secretos/`.env`, Auth/RBAC, CORS, headers, rate limiting, y **revisión/mantenimiento de las configuraciones de seguridad en GitHub** como CodeQL, Secret scanning y Private vulnerability reporting). Responde directamente al Orchestrator bajo las mismas reglas de supervisión.
- **Portabilidad y detección dinámica (Gemini / Claude):** los tiers (`reasoning` / `fast`) son agnósticos de proveedor. Cada entorno selecciona automáticamente el mejor modelo pensador para `reasoning` y el subagente rápido disponible para `fast` (con fallback automático al agente principal si el entorno actual no dispone de subagentes o browser).
- **Runbooks reutilizables (`docs/RUNBOOKS.md`):** antes de ejecutar tareas repetitivas (Jira, GitHub PRs, QA en `localhost`), consultar [`docs/RUNBOOKS.md`](docs/RUNBOOKS.md) para no re-descubrir flujos desde cero. Si una tarea es nueva o incierta, probar y verificar primero, y luego registrar el procedimiento validado en `docs/RUNBOOKS.md`.
- **Memoria en tickets (`### Memory & Docs Update`):** incluir dentro de `## Notes & Obvs` de cada ticket nuevo qué documentación, runbook o regla debe actualizarse antes del merge.

## Code Conventions

- **Vue 3 Composition API:** usar siempre `<script setup lang="ts">` en todos los SFCs; nunca Options API.
- **Macros tipadas:** declarar `defineProps<...>()`, `defineEmits<...>()` y `defineModel<...>()` usando tipos de TypeScript.
- **TypeScript estricto:** `strict`, `noUnusedLocals` y `noUnusedParameters` activos en `tsconfig.json`. Centralizar tipos compartidos en `src/types/index.ts`; no usar `any`.
- **Estilos con tokens Tailwind y Dark Mode:** usar variables CSS (`--color-*` definidas en `01 · Design System` de Figma) mapeadas a tokens de `tailwind.config.js` para alternar **Light** (`#FFFFFF`, `#F6F3EC`, `#00004A`, `#8A0A0A`, `#0B0B0E`) y **Dark Gold Edition** (`#0B0B0E`, `#14161F`, `#F6F3EC`, `#C9A24D`, `#8A0A0A`, `#E04848` texto) sin duplicar componentes. Esquinas suaves según Figma (`rounded-lg` en controles, filas y badges; `rounded-2xl` en paneles y modales; `rounded-full` en píldoras), `cursor-pointer` en todo lo clickeable y subrayado al pasar sobre links (reglas globales en `src/style.css`), tipografías `Playfair Display` + `Plus Jakarta Sans` con `tabular-nums` en precios. No hardcodear colores hexadecimales en componentes.
- **Idiomas (i18n) y alcance:** **Español** por defecto + **English** + **Français** + **Português** + **日本語** + **中文** (lista en `src/i18n/locales.ts`; toda clave nueva se agrega en los 6 diccionarios). Nicho actual: **solo Fútbol (Soccer)**.
- **Estado global y ciclo de vida:** usar **Pinia** para estado compartido (filtros, moneda, tema Light/Dark, idioma, colección), evitando estado suelto en módulos y cuidando reactividad y ciclo de vida.
- **Responsive mobile-first:** diseñar base móvil y escalar con breakpoints `md:` / `lg:`.
- **Accesibilidad básica:** incluir `alt` descriptivo en imágenes, `aria-label` en controles sin texto visible y etiquetas HTML semánticas (`main`, `section`, `article`, `nav`).
- **Modularización:** componentes pequeños y de una sola responsabilidad. Antes de crear uno nuevo, verificar si un componente de `src/components/base/` resuelve la necesidad.
- **Comentarios mínimos:** respetar la regla #6 de [`ai-workflow/AGENTS.md`](ai-workflow/AGENTS.md) (evitar comentarios obvios; solo cuando aporten contexto no deducible del código o cabecera de hasta 3 líneas en archivos nuevos).

## Commit & PR Conventions

- **Idioma obligatorio:** mensajes de commit y títulos de PR siempre en **inglés** (el resto de la comunicación y tickets puede ir en español).
- **Formato de commit:** `<type>(<scope>): <english lowercase description> CVC-<N>` (ejemplo: `feat(cards): add category filter CVC-5`).
- **Types permitidos:** `feat | fix | docs | style | refactor | test | chore | perf | ci | build | revert`.
- **Nombre de rama:** `<feat|fix|docs|chore|refactor|style|test>/CVC-<N>-<slug-kebab>` saliendo siempre desde `main`.
- **Pull Requests y Merge:** título con el **mismo formato de commit** (`<type>(<scope>): <english lowercase description> CVC-<N>`). El repo usa exclusivamente **Squash and merge** (1 ticket = 1 commit limpio en `main`), con borrado automático de ramas tras el merge.
- **Checks de CI:** en cada PR, GitHub Actions valida `npm run typecheck`, `npm run test`, `npm run build`, los E2E (`npm run test:e2e`), el título del PR y el nombre de la rama.
- **Rama `main` protegida:** el ruleset `Protect main` exige PR + 1 aprobación, conversaciones resueltas y bloquea force-push y borrado. Los Owners (`Organization admin`) cuentan con bypass para PRs de mantenimiento/setup cuando sea necesario.
- **Flujo de revisión:** el PM/TL hace `git pull` de la rama, revisa y prueba localmente, aprueba o deja comentarios y ejecuta el merge.
- **Descripción del PR:** completar la plantilla `.github/pull_request_template.md` (ticket, resumen, capturas ante cambios visuales y checklist).

### Mantenimiento continuo de documentación y memoria

- **`CHANGELOG.md`:** historial de versiones del proyecto. Entradas por fecha (`## AAAA-MM-DD`) con secciones `Added` / `Changed` / `Fixed` / `Removed`, citando el ticket `CVC-<N>` cuando corresponda.
- **`README.md`:** estado actual del proyecto para humanos (qué es, stack, requisitos, instalación, cómo correrlo y estructura general), sin duplicar `AGENTS.md`.
- **Documentos vivos (`docs/PROJECT_PLAN.md`, `docs/RUNBOOKS.md`, `AGENTS.md`):** mantenerlos siempre al día ante cada cambio de arquitectura, decisión de producto, convención UI/UX o aprendizaje operativo.
- **Páginas oficiales en Confluence (Jira Documentos):** mantener actualizadas automáticamente al cierre de hitos/PRs relevantes las dos páginas acordadas: **`Business & Engineering - Knowledge Base`** (10 secciones base) y **`Plan Maestro · Fases, Bloques y Roadmap`**.
- **Verificación obligatoria:** en cada iteración, después de cada commit o PR, el agente verifica que `CHANGELOG.md`, `README.md` y los documentos afectados reflejen el estado actual del repositorio. Si no coinciden, los edita en la misma rama/PR.

## What NOT to Do

- **No ejecutar comandos de consola** (`npm`, `git`, etc.) **ni acciones en herramientas externas** (Jira, GitHub) por iniciativa propia: listar los comandos exactos para que los ejecute el humano. Única excepción: el humano lo solicita o lo aprueba explícitamente. *(Ajuste del proyecto sobre la regla #1 de [`ai-workflow/AGENTS.md`](ai-workflow/AGENTS.md).)*
- **No hacer push directo a `main`**, ni usar `git push --force` o `--no-verify`.
- **No instalar dependencias nuevas** si el ticket no lo indica explícitamente.
- **No usar Options API** ni patrones legados de Vue 2.
- **No usar imports relativos con `../`**: usar siempre el alias `@/`.
- **No hardcodear colores hexadecimales** en componentes o estilos.
- **No modificar archivos dentro de `ai-workflow/`** (pertenece a un repositorio separado).
- **No silenciar errores de compilación o tipos** (`// @ts-ignore`, `as any`, etc.) para hacer pasar un check.
- **No codificar cambios visuales que no estén diseñados y aprobados en Figma**, ni crear/asignar tickets FE sin los links `node-id` de Figma (ver *Design-First Gate*).
- **No salir del alcance del ticket:** si aparece una mejora o deuda técnica fuera de alcance, proponerla como un ticket separado.
- **No diseñar ni implementar backend, base de datos o hosting** hasta que el PM/TL cierre la fase Frontend y habilite esa etapa.
