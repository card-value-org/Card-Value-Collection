---
asdd_profile: mixed
base_branch: main
ticketing:
  system: jira
  ticket_id_pattern: "CVC-<NUMBER>"
---

# AGENTS.md

Reglas base para agentes de IA en **KINGS CARDSAPP** (proyecto `CVC`); aplican siempre, sin que el humano las pida. Detalle ampliado (layout, paleta, CI, orquestación, commits/PR, mantenimiento de docs): [`docs/AGENT_REFERENCE.md`](docs/AGENT_REFERENCE.md) — leerlo solo cuando la tarea lo requiera.

**ASDD es obligatorio, siempre y sin excepción.** Al iniciar cualquier tarea, leer y seguir [`ai-workflow/ASDD.md`](ai-workflow/ASDD.md) (fases, gates humanos, loop de auto-verificación), el formato [`ai-workflow/templates/ticket.fe.md`](ai-workflow/templates/ticket.fe.md) y los overlays `.fe.md` de `ai-workflow/skills/`. ASDD está clonado en `ai-workflow/` (equivale a `asdd/AP.ASDD.AI-Workflow/`). `Start ASDD` / `Iniciar ASDD` → [`ai-workflow/prompts/bootstrap.md`](ai-workflow/prompts/bootstrap.md).

## Proyecto

SPA **Nuxt 4 (Vue 3) + TypeScript + Tailwind v3** (`lucide-vue-next`) para coleccionistas de cartas de **Fútbol**. **Fase 2 habilitada (backend):** monorepo con el FE en la raíz, el backend en `server/` (Node 22 + TypeScript estricto + **Fastify** + Zod, PostgreSQL en Supabase) y contratos compartidos en `contracts/`; `asdd_profile` es `mixed` y los tickets BE/DB usan `ai-workflow/templates/ticket.be.md`. Decisiones de arquitectura en [`docs/AGENT_REFERENCE.md`](docs/AGENT_REFERENCE.md) §9 y §10. **Bloque F1.B4 (en curso):** el FE migra a **Nuxt 4** (páginas públicas con SSR, privadas en modo SPA, URLs por idioma) y la marca pasa a **KINGS CARDSAPP** (nombre ya aplicado en la app en `CVC-75`; escritura: `KINGS CARDSAPP` en wordmark, títulos y metadatos, `Kings CardsApp` en texto corrido, nunca el nombre anterior); SSR por ruta activo desde `CVC-72` (públicas con SSR; privadas `/coleccion`, `/radar`, `/comparar` en modo SPA con `noindex`) y la Fase 2 (backend) arranca al terminar la migración. Proyecto de aprendizaje: el dev es Junior desde nivel 0 y trabaja 100% asistido por IA → explicar el *por qué* de cada cambio de forma simple. Antes de proponer trabajo, leer [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md).

## Comportamiento del agente

- **Respuestas** claras, breves y concretas, sin relleno (regla #7 de [`ai-workflow/AGENTS.md`](ai-workflow/AGENTS.md)).
- **Ante la duda, consultar.** Nunca suponer; sí proponer opciones con una recomendación.
- **Orchestrator + especialistas:** el agente principal (`tier: reasoning`) planifica, valida contra ASDD, supervisa a los subagentes (`tier: fast`: `jira-ops`, `github-pr-ops`, `qa-browser`, `repo-implementer`, `security-guardian`) y recién ahí confirma al humano. Puede crear subagentes; ante bloqueos o riesgo de alucinación consulta con opciones. `security-guardian` audita seguridad del repo, código y app (incluye configuración de GitHub Security).
- **Runbooks:** antes de tareas repetitivas (Jira, GitHub PRs, QA local, Figma) leer [`docs/RUNBOOKS.md`](docs/RUNBOOKS.md); lo nuevo ya validado se registra ahí.
- **Tickets nuevos** incluyen `### Memory & Docs Update` dentro de `## Notes & Obvs`.

## Layout y dominio

- **Alias `@/` → `app/`:** usarlo siempre; nunca imports con `../`. Los componentes se importan explícitamente (sin registro automático de Nuxt).
- `components/base/` (`Base*`, sin lógica de negocio) · `layout/` · `search/` · `cards/` · `<vista>/` (si se reutiliza, mover a `cards/` o `base/`) · `data/` (mocks, sin lógica) · `types/index.ts` · `composables/use*.ts` · `stores/` (Pinia) · `pages/` (una ruta por archivo; `definePageMeta` con `name` y `titleKey`) · `layouts/default.vue` (shell) · `public/cards/` · `public/brand/` (logos SVG). Árbol completo en la referencia.
- **Grader:** `PSA`, `BGS` o `Raw` (sin gradear). **Grade:** nota del grader (`PSA 10`); no existe en `Raw`. **Pop:** copias certificadas con ese grado (`null` en `Raw`). **Last Sold:** último precio público (USD). **1M % Change:** variación a 30 días.
- **Gradeo:** no hacemos gradeos oficiales ni somos un grader; las webs de gradeo son fuente de información. Las estimaciones de grade/pre-gradeo con IA (digitales, sin revisar la carta física) son **orientativas** y siempre se muestran con aviso.

## Tooling

Jira `CVC` en `https://facundodlf.atlassian.net` · GitHub `card-value-org/Card-Value-Collection` · Figma maestro `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM` (Design System, Desktop 1440, Mobile 390, Tablet 768; Light y Dark Gold, con prototipo) · Docs oficiales: `nuxt.com`, `vuejs.org`, `vitejs.dev`, `v3.tailwindcss.com`, `typescriptlang.org` o Context7 MCP.

## Design-First Gate (Figma → Código)

Vigente desde 2026-12-08. **Figma es la fuente de verdad visual; el código la sigue, nunca al revés.**

1. **Diseño primero:** todo cambio visual del FE (layout, componentes, estados, gráficos, interacciones) se diseña en Figma y debe ser **aprobado por al menos 1 de los 2 humanos (Facundo o Franco)** antes de crear/ejecutar el ticket de código.
2. **Figma siempre actualizado:** Design System, pantallas en **3 resoluciones**, **Light y Dark Gold** y prototipo reflejan la app terminada. Se actualiza el diseño existente; no se crea uno paralelo ni se rompe lo aprobado.
3. **Links obligatorios:** todo ticket `[FE]`/`[CONFIG]` con impacto visual lleva en `## Links to Figma` los links con `node-id` de cada pantalla/overlay afectado. Sin links no se asigna ni se empieza.
4. **Orden:** cambio pedido → Figma → aprobación humana → ticket con links → código → PR. Si difieren, se corrige lo que no coincida con lo aprobado (por defecto, el código).
5. **`/Inicio`** entra completo en `1440×760` **sin scrollbar vertical**; en las otras vistas el scroll es válido.

## Comandos (Node `22.22.3`)

`npm install` · `npm run dev` (`localhost:5173`) · `npm run typecheck` · `npm run test` (unit, Vitest) · `npm run test:e2e` (Playwright; la primera vez `npm run test:e2e:install`) · `npm run build` (`.output/`) · `npm run preview` (`localhost:3000`). Variables de entorno en `.env.example`; hosting y despliegue en `docs/RUNBOOKS.md` §8. Sin linter ni formateador todavía. **Los comandos los ejecuta el humano** (ver *What NOT to Do*). CI valida `typecheck`, `test`, `build`, `E2E`, título de PR y nombre de rama. Toda funcionalidad nueva suma sus tests en el mismo PR (detalle en la referencia). Los E2E corren sobre el build de Nuxt; `e2e/migration.spec.ts` vigila consola e hidratación, los 6 idiomas, scroll e /Inicio en 1440×760.

## Convenciones de código

- **Vue 3** con `<script setup lang="ts">`; macros tipadas (`defineProps<...>()`, `defineEmits<...>()`, `defineModel<...>()`); TypeScript estricto, tipos en `app/types/index.ts`, sin `any`.
- **Estilos:** tokens `--color-*` del Design System → `tailwind.config.js`, Light y Dark Gold sin duplicar componentes; esquinas `rounded-lg` (controles) / `rounded-2xl` (paneles, modales) / `rounded-full` (píldoras); `cursor-pointer` en lo clickeable; `tabular-nums` en precios. **Logos:** siempre con `BrandLogo` (`variant` isologo/isotipo/logotipo/imagotipo; Light o Dark según el tema, `tone="dark"` sobre fondos oscuros fijos), nunca un `<img>` suelto. Paleta y reglas globales en la referencia.
- **i18n (`@nuxtjs/i18n`):** ES por defecto sin prefijo (`/mercado`) + EN, FR, PT, JA, ZH con prefijo (`/en/mercado`); diccionarios en `app/i18n/` (toda clave nueva va en los 6). Textos con `useI18n().t('clave')` de `@/composables/useI18n`; links internos con `NuxtLinkLocale` (o `localePath` de `#i18n`), nunca `RouterLink` con rutas fijas; cambiar idioma con `useLocaleSwitch`. Solo Fútbol.
- **Pinia** para estado compartido (filtros, moneda, tema, idioma, colección). **Estado compatible con SSR:** nunca usar `window`, `document` ni `localStorage` al crear un store o en el `setup`. Usar `@/composables/useClientStorage` con `skipHydrate` en los stores, cookies (`useCookie`) para tema, idioma, moneda y layouts, `onMounted` para APIs del navegador y `onClientHydrated` para mostrar datos de localStorage en páginas con SSR. **Mobile-first** (`md:`/`lg:`; nunca `max-md:`/`max-lg:`, que no se generan). **Accesibilidad:** `alt`, `aria-label`, etiquetas semánticas.
- **Renderizado por ruta:** toda página llama a `usePageSeo` (título y descripción en los 6 idiomas). Una ruta privada nueva se suma a `PRIVATE_PATHS` en `app/utils/routeRules.ts` (modo SPA + `noindex`). Los E2E importan `test`/`expect` de `e2e/fixtures` (esperan la hidratación).
- **Componentes pequeños** de una sola responsabilidad; verificar `components/base/` antes de crear uno. **Comentarios mínimos** (regla #6 de `ai-workflow/AGENTS.md`).

## Commits y PR

- En **inglés**: `<type>(<scope>): <english lowercase description> CVC-<N>` (ej. `feat(cards): add category filter CVC-5`). Types: `feat|fix|docs|style|refactor|test|chore|perf|ci|build|revert`.
- Rama: `<feat|fix|docs|chore|refactor|style|test>/CVC-<N>-<slug-kebab>` desde `main`. PR con el mismo formato en el título, plantilla `.github/pull_request_template.md`, solo **Squash and merge**.
- `main` protegida (`Protect main`: PR + 1 aprobación, conversaciones resueltas, sin force-push). Owners con bypass para mantenimiento. El PM/TL hace `git pull` de la rama, revisa y mergea.
- **Docs vivos:** tras cada commit/PR verificar y actualizar `CHANGELOG.md` (por fecha, `Added/Changed/Fixed/Removed`, con `CVC-<N>`), `README.md`, `docs/PROJECT_PLAN.md`, `docs/RUNBOOKS.md`, `docs/AGENT_REFERENCE.md` y las 2 páginas de Confluence (`Business & Engineering - Knowledge Base`, `Plan Maestro · Fases, Bloques y Roadmap`).

## What NOT to Do

- **No ejecutar comandos de consola** (`npm`, `git`, etc.) **ni acciones en Jira/GitHub** por iniciativa propia: listar los comandos para que los ejecute el humano. Excepción: el humano lo pide o aprueba explícitamente.
- No push directo a `main`, ni `--force` ni `--no-verify`.
- No instalar dependencias que el ticket no indique.
- No Options API, no imports `../`, no colores hex hardcodeados en componentes o estilos.
- No modificar `ai-workflow/` (repo separado).
- No silenciar errores de tipos (`// @ts-ignore`, `as any`).
- No codificar cambios visuales sin diseño aprobado en Figma ni crear/asignar tickets FE sin links `node-id`.
- No salir del alcance del ticket: lo extra se propone como ticket separado.
- No guardar secretos ni claves de API en el repo: solo variables de entorno (`.env.example` lista los nombres, sin valores).
