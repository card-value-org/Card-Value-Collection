# Referencia ampliada para agentes

Detalle que **no** se carga en cada turno. `AGENTS.md` tiene las reglas cortas y siempre activas; consultar este archivo solo cuando la tarea lo requiera (layout completo, paleta, CI, orquestación, commits/PR, mantenimiento de docs).

---

## 1. Project Layout (completo)

- **Alias `@/`:** mapea a `app/` (lo provee Nuxt; `vitest.config.ts` lo replica para los unit tests). Usar siempre `@/`, nunca imports relativos con `../`.
- **`app/components/base/`:** componentes de UI genéricos y reutilizables sin lógica de negocio (prefijo `Base*`).
- **`app/components/layout/`:** componentes de estructura de página (`AppTopNav`, `NavDrawer`, `MobileTabBar`, `PreferencesMenu`, `AccountMenu`, `MarketPulseTicker`).
- **`app/components/search/`:** Buscador Universal (`UniversalSearchModal`), montado una sola vez en `app/layouts/default.vue` y abierto vía `useSearchStore`.
- **`app/components/cards/`:** componentes específicos del dominio de cartas y guía de precios.
- **`app/components/<vista>/`:** secciones propias de una sola vista (ej. `home/` para la página `index.vue`); si se reutilizan en otra vista, mover a `cards/` o `base/`.
- **`app/data/`:** datos mock temporales; serán reemplazados por llamadas a la API en la fase Backend. No agregar lógica de negocio acá.
- **`app/types/index.ts`:** interfaces y tipos TypeScript compartidos.
- **`app/composables/`:** lógica reactiva reutilizable (`use*.ts`).
- **`public/cards/`:** imágenes estáticas de cartas, referenciadas desde raíz como `/cards/<archivo>.png`.
- **`public/brand/`:** los 4 logos de KINGS CARDSAPP en SVG optimizado (`<variante>-dark.svg` para fondo oscuro, `<variante>-light.svg` para fondo claro), exportados del Design System de Figma (`CVC-76`). Al optimizar con svgo hay que conservar el `viewBox` (`removeViewBox: false`); sin él el logo se recorta en vez de escalar.
- **Páginas y rutas (Nuxt):** cada archivo de `app/pages/` es una ruta (`index.vue` → `/`, `mercado.vue`, `coleccion.vue`, `checklists.vue`, `radar.vue`, `comparar.vue`, `cards/[id].vue`). Cada página declara en `definePageMeta` su `name` (`home`, `market`, `card-detail`, etc.) y su `titleKey`; los links internos usan `NuxtLinkLocale` para conservar el idioma. `app/router.options.ts` define el scroll al navegar y `app/middleware/` la portada del idioma elegido.
- **`app/utils/`:** funciones sin estado que también usa `nuxt.config.ts` (ej. `routeRules.ts`, rutas privadas por idioma); no importan nada de la app.
- **Shell y stores:** `app/app.vue` monta `<NuxtLayout><NuxtPage /></NuxtLayout>`; `app/layouts/default.vue` es el shell (nav, Buscador Universal, login y toasts) y `app/stores/` el estado global Pinia (`@pinia/nuxt`).
- **Config:** `nuxt.config.ts` (`srcDir: app/`, `ssr: true` con `routeRules` para las privadas desde `CVC-72`, `head`, `runtimeConfig.public.apiBase`, módulos Tailwind, Pinia, i18n, sitemap y robots, puerto 5173), `vitest.config.ts` (unit tests) y `playwright.config.ts` (E2E sobre el build). El build va a `.output/`; ya no quedan archivos de la etapa Vite (`index.html`, `vite.config.ts`, `src/`, `dist/`). Los componentes se importan explícitamente con `@/` (registro automático desactivado).

## 2. Tooling

- **Jira:** proyecto `CVC` en `https://facundodlf.atlassian.net` (tablero Kanban).
- **GitHub:** organización `card-value-org` (`Card-Value-Collection`).
- **Figma:** diseño maestro `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM` (páginas `01 · Design System`, `02 · Desktop App (1440px)`, `03 · Mobile App (390px)`, `04 · Tablet App (768px)`). Cada pantalla existe en **Light** y **Dark Gold** con prototipo clickeable. Procedimiento y nodos de referencia en `docs/RUNBOOKS.md` §6.
- **Documentación externa:** consultar fuentes oficiales (`nuxt.com`, `vuejs.org`, `vitejs.dev`, `v3.tailwindcss.com`, `typescriptlang.org`) o Context7 MCP cuando esté disponible en la sesión.

## 3. Comandos del proyecto

**Runtime:** Node.js `22.22.3` (fijado en `.nvmrc` y `package.json` → `engines`).

```bash
npm install        # instala dependencias del proyecto
npm run dev        # levanta Nuxt (nuxt dev) en http://localhost:5173
npm run typecheck  # ejecuta nuxt typecheck (vue-tsc con la config estricta de Nuxt)
npm run test       # unit tests con Vitest (una corrida); test:watch en modo watch
npm run test:e2e   # E2E con Playwright contra el build (desktop 1440 + mobile 390); la primera vez: npm run test:e2e:install
npm run build      # ejecuta nuxt build (genera .output/)
npm run preview    # sirve el build en http://localhost:3000 (nuxt preview; otro puerto con PORT)
```

**Producción:** `node .output/server/index.mjs` con las variables de `.env.example` (`NUXT_SITE_URL`, `NUXT_PUBLIC_I18N_BASE_URL`, `NUXT_PUBLIC_API_BASE`), que se leen al arrancar. Opciones de hosting (Cloudflare, Vercel, Netlify o servidor Node, sin decidir) en `docs/RUNBOOKS.md` §8. `vite` y `@vitejs/plugin-vue` siguen como dependencias de desarrollo: `vite` fija la misma versión que usa Nuxt y el plugin lo usa Vitest.

Todavía no hay scripts de linter ni formateador. Los comandos los ejecuta el humano (salvo que lo pida o apruebe explícitamente).

## 4. Testing, Automation & CI/CD

La calidad y verificación continua se estructuran en 4 capas automatizables desde CI/CD (GitHub Actions):

- **Unit Tests (`Vitest` + `@vue/test-utils` en FE; runner equivalente en BE):** cobertura de stores Pinia, composables, formatters, utilidades, servicios, DTOs y componentes reutilizables.
- **Test Cases por Acceptance Criteria (AC):** cada ticket deriva sus casos de prueba directamente de sus líneas `Given / When / Then` (incluyendo estados borde: vacío, error, permisos/Guest, validaciones).
- **Integration & E2E / Smoke Automation (`Playwright`):** flujos críticos punta a punta (navegación, búsqueda, Mi Colección, Radar, Comparador, Auth) ejecutables de forma automática contra preview/staging.
- **Pipeline CI/CD (GitHub Actions):** todo PR hacia `main` debe ejecutar de forma automática `typecheck`, `build`, validación de rama/título PR y, una vez configurado el runner, la suite automática de tests (`npm run test`) como gate obligatorio antes del merge.

*(Estado: en CI ya corren `typecheck`, los unit tests (`npm run test`), `build` y el job `E2E (Playwright)` (`npm run test:e2e`), desde `CVC-46`. Los unit tests van en `app/**/*.spec.ts`, al lado del código que prueban, con el setup común en `app/test/setup.ts`. Los E2E van en `e2e/*.spec.ts` y buscan por rol y texto visible en español. Los E2E corren sobre el build de Nuxt (`.output`), igual que en producción. Toda funcionalidad nueva suma sus tests en el mismo PR. Pendientes `CVC-48` (Fase 2 BE) y `CVC-49` (Fase 3 Prod), ambos en Backlog.)*

## 5. Orquestación de Agentes y Memoria Viva

Para optimizar tiempos, consumo de tokens y consistencia entre sesiones (independiente de si el desarrollador usa **Gemini** o **Claude**):

- **Orchestrator (`tier: reasoning`):** agente pensador principal. Planifica, valida contra ASDD (`ai-workflow/`), redacta órdenes precisas usando los runbooks probados, **supervisa el resultado del subagente, pide correcciones si algo no cumple y recién ahí aprueba y confirma al humano**. Tiene **libertad para crear o solicitar nuevos subagentes especializados y/o ajustar tiers** según la necesidad de la tarea, y ante dudas, bloqueos, incertidumbre o riesgo de alucinación **consulta al humano presentando opciones claras con una recomendación**.
- **Subagentes Especialistas (`tier: fast`):** ejecutan tareas acotadas o repetitivas bajo orden explícita del Orchestrator (`jira-ops`, `github-pr-ops`, `qa-browser`, `repo-implementer`, **`security-guardian`**, o nuevos especialistas que el Orchestrator defina).
- **`security-guardian` (Guardián de Seguridad y Ciberseguridad):** subagente dedicado exclusivamente a probar, auditar y asegurar la seguridad e integridad de toda la app, el código y el repositorio (vulnerabilidades/Dependabot, sanitización/XSS, secretos/`.env`, Auth/RBAC, CORS, headers, rate limiting, y **revisión/mantenimiento de las configuraciones de seguridad en GitHub** como CodeQL, Secret scanning y Private vulnerability reporting). Responde directamente al Orchestrator bajo las mismas reglas de supervisión.
- **Portabilidad (Gemini / Claude):** los tiers (`reasoning` / `fast`) son agnósticos de proveedor. Cada entorno selecciona el mejor modelo pensador para `reasoning` y el subagente rápido disponible para `fast` (con fallback al agente principal si no hay subagentes o browser).
- **Runbooks (`docs/RUNBOOKS.md`):** antes de tareas repetitivas (Jira, GitHub PRs, QA en `localhost`, Figma), consultarlos para no re-descubrir flujos. Si una tarea es nueva o incierta, probar y verificar primero y luego registrar el procedimiento validado.
- **Memoria en tickets (`### Memory & Docs Update`):** incluir dentro de `## Notes & Obvs` de cada ticket nuevo qué documentación, runbook o regla debe actualizarse antes del merge.

## 6. Convenciones de código (completas)

- **Vue 3 Composition API:** `<script setup lang="ts">` en todos los SFCs; nunca Options API.
- **Macros tipadas:** `defineProps<...>()`, `defineEmits<...>()` y `defineModel<...>()` con tipos de TypeScript.
- **TypeScript estricto:** `strict`, `noUnusedLocals` y `noUnusedParameters` activos en `tsconfig.json`. Tipos compartidos en `app/types/index.ts`; no usar `any`.
- **Estilos con tokens Tailwind y Dark Mode:** variables CSS (`--color-*` definidas en `01 · Design System` de Figma) mapeadas a tokens de `tailwind.config.js` para alternar **Light** (`#FFFFFF`, `#F6F3EC`, `#00004A`, `#8A0A0A`, `#0B0B0E`) y **Dark Gold Edition** (`#0B0B0E`, `#14161F`, `#F6F3EC`, `#C9A24D`, `#8A0A0A`, `#E04848` texto) sin duplicar componentes. Esquinas suaves según Figma (`rounded-lg` en controles, filas y badges; `rounded-2xl` en paneles y modales; `rounded-full` en píldoras), `cursor-pointer` en todo lo clickeable y subrayado al pasar sobre links (reglas globales en `app/style.css`), tipografías `Playfair Display` + `Plus Jakarta Sans` con `tabular-nums` en precios. No hardcodear colores hexadecimales en componentes.
- **Idiomas (i18n):** Español por defecto + English + Français + Português + 日本語 + 中文 (lista en `app/i18n/locales.ts`; toda clave nueva se agrega en los 6 diccionarios). Nicho actual: **solo Fútbol (Soccer)**.
- **URLs por idioma (`CVC-71`, `@nuxtjs/i18n`):**
  - **Estrategia:** `prefix_except_default`. Español sin prefijo (`/mercado`) y el resto con prefijo (`/en/mercado`, `/ja/cards/<id>`).
  - **Configuración:** en `nuxt.config.ts` (`restructureDir: 'app'`, `langDir: 'i18n'`). Cada diccionario de `app/i18n/` tiene `export default`, porque el módulo lo carga solo cuando se usa ese idioma.
  - **Textos:** `useI18n()` de `@/composables/useI18n` sigue dando `t('clave')` con `MessageKey` y `locale`. Por dentro usa `$i18n` del módulo, y el idioma activo sale de la URL.
  - **Links:** usar `NuxtLinkLocale` (`import { NuxtLinkLocale } from '#components'`) con rutas por nombre (`{ name: 'card-detail', params }`) o por path (`'/mercado'`). Las rutas internas pasan a llamarse `market___en`; por eso un `RouterLink` con `{ name: 'market' }` ya no funciona. En la navegación principal, `useSectionLink` da `linkTo` e `isActive` con el prefijo del idioma.
  - **Selector de idioma:** `useLocaleSwitch()` es un v-model. Al asignarle un idioma navega a la misma página en ese idioma y guarda la elección en la cookie `cvc-locale`. No se detecta el idioma del navegador.
  - **Middleware** `app/middleware/locale-preference.global.ts`: solo en la primera carga, si se entra a `/` con otro idioma guardado, redirige a su portada (`/en`).
  - **SEO:** `useLocaleHead({ seo: true })` en el layout publica `<html lang>` (`es-ES`, `en-US`…) y los `<link rel="alternate" hreflang>`. La URL absoluta sale de `i18n.baseUrl` y en producción se pisa con `NUXT_PUBLIC_I18N_BASE_URL` (`.env.example`).
  - **Formatos:** `Intl` usa el `locale` de `useI18n()`, o sea el de la URL.
  - **Tests:** el reemplazo de `#app` en Vitest expone un `$i18n` mínimo con los mismos diccionarios; `testLocale` (`@/test/nuxtApp`) cambia el idioma en un test.
- **Estado global:** **Pinia** para estado compartido (filtros, moneda, tema Light/Dark, idioma, colección), evitando estado suelto en módulos y cuidando reactividad y ciclo de vida.
- **Estado compatible con SSR (`CVC-70`):** el código que corre al crear un store o en el `setup` de un componente también corre en el servidor, donde no existen `window`, `document` ni `localStorage`.
  - **Preferencias** (tema, idioma, moneda, layouts de Mercado y Mi Colección, y set y filtro de Checklists): cookies con `usePreferenceCookie` (`@/composables/usePreferenceCookie`, sobre `useCookie`; `cvc-*`, 1 año, `sameSite: lax`; un valor inválido vuelve al de por defecto). Así el servidor pinta lo mismo que el navegador.
  - **Datos del usuario simulados** (sesión, colección, checklists, alertas y widgets): siguen en `localStorage`, pero solo a través de `readStorage` / `writeStorage` / `removeStorage` (`@/composables/useClientStorage`). El estado devuelto por el store va envuelto en `skipHydrate(...)`, para que el navegador no lo pise con el estado vacío del servidor. Si esos datos se ven en una página con SSR, el store arranca con el valor por defecto (igual que el servidor) y aplica lo guardado con `onClientHydrated` (después de la hidratación); ej. las marcas "La tengo" de Checklists.
  - **Tema e idioma en `<html>`:** `useHead({ htmlAttrs })` en `app/layouts/default.vue`. En el navegador además se aplica la clase `dark` al instante, porque `useHead` actualiza después del primer dibujo y en modo SPA se vería un destello claro.
  - **APIs del navegador** (`matchMedia`, hora actual para cuentas regresivas): se leen en `onMounted`. Los listeners de `document` dentro de handlers u `onMounted` ya son seguros.
  - **Menú de cuenta (`CVC-72`):** el servidor no conoce la sesión guardada, así que `AccountMenu` muestra "Ingresar" hasta montarse y después el avatar.
- **SSR por ruta y SEO (`CVC-72`):**
  - **Rutas:** `ssr: true`. Las privadas (`PRIVATE_PATHS` en `app/utils/routeRules.ts`, usado por `nuxt.config.ts`: `/coleccion`, `/radar`, `/comparar`, en los 6 idiomas) llevan `routeRules` con `ssr: false` (modo SPA) y `robots: false` (`X-Robots-Tag: noindex`). Caché por ruta (`swr`) preparada en un comentario para cuando haya API.
  - **Meta por página:** `usePageSeo({ title, description, noindex })` (`@/composables/usePageSeo`): `<title>` `<página> · KINGS CARDSAPP` (Inicio solo la marca), descripción, Open Graph y Twitter. `canonical`, `og:url`, `og:locale` y `hreflang` los pone i18n en el layout. Claves `seo.*` y `errors.*` en los 6 diccionarios.
  - **Sitemap y robots:** `@nuxtjs/sitemap` (`sitemaps: false` → un solo `/sitemap.xml` con cada página pública y cada carta de `app/data/cards` en los 6 idiomas, con `hreflang`) y `@nuxtjs/robots`. URL pública: `NUXT_SITE_URL` (y `NUXT_PUBLIC_I18N_BASE_URL` para i18n). En local avisa que la URL es `localhost`: es esperable.
  - **Errores:** `app/error.vue` (404 y genérico) dentro del layout y traducido; vuelve al inicio con `clearError`. Una carta inexistente sigue mostrando su aviso pero responde 404 (`setResponseStatus`).
  - **Datos estructurados:** `useWebsiteJsonLd` publica `WebSite` en Inicio.
  - **Tests:** `e2e/fixtures.ts` hace que `page.goto`/`page.reload` esperen la hidratación (`window.useNuxtApp().isHydrating === false`). `e2e/seo.spec.ts` pide el HTML sin JavaScript. `e2e/migration.spec.ts` (`CVC-73`) recorre los 6 idiomas sin errores de consola ni de hidratación (también con sesión, marcas y cookies guardadas), las privadas en modo SPA, el scroll horizontal y /Inicio en 1440×760 (Light y Dark).
- **Responsive mobile-first:** base móvil y escalar con `md:` / `lg:`. **No usar variantes `max-*`** (`max-md:`, `max-lg:`): como `tailwind.config.js` define las pantallas `short` y `tiny` con `raw`, Tailwind no las genera y no avisa. Escribir la clase de móvil sin prefijo y deshacerla con `md:`/`lg:` (ej. `w-9 md:w-auto`) (`CVC-75`).
- **Accesibilidad básica:** `alt` descriptivo en imágenes, `aria-label` en controles sin texto visible y etiquetas semánticas (`main`, `section`, `article`, `nav`).
- **Modularización:** componentes pequeños y de una sola responsabilidad; antes de crear uno nuevo, verificar si `app/components/base/` ya lo resuelve.
- **Comentarios mínimos:** regla #6 de [`ai-workflow/AGENTS.md`](../ai-workflow/AGENTS.md) (evitar comentarios obvios; solo contexto no deducible o cabecera de hasta 3 líneas en archivos nuevos).

## 7. Commit & PR (completo)

- **Idioma obligatorio:** commits y títulos de PR en **inglés** (el resto de la comunicación y tickets puede ir en español).
- **Formato de commit:** `<type>(<scope>): <english lowercase description> CVC-<N>` (ej. `feat(cards): add category filter CVC-5`).
- **Types permitidos:** `feat | fix | docs | style | refactor | test | chore | perf | ci | build | revert`.
- **Nombre de rama:** `<feat|fix|docs|chore|refactor|style|test>/CVC-<N>-<slug-kebab>` saliendo siempre desde `main`.
- **PR y merge:** título con el mismo formato de commit. Solo **Squash and merge** (1 ticket = 1 commit en `main`), con borrado automático de ramas.
- **CI:** en cada PR, GitHub Actions valida `npm run typecheck`, `npm run test`, `npm run build`, los E2E (`npm run test:e2e`), el título del PR y el nombre de la rama.
- **`main` protegida:** el ruleset `Protect main` exige PR + 1 aprobación, conversaciones resueltas y bloquea force-push y borrado. Los Owners (`Organization admin`) tienen bypass para PRs de mantenimiento/setup.
- **Revisión:** el PM/TL hace `git pull` de la rama, revisa y prueba localmente, aprueba o comenta y ejecuta el merge.
- **Descripción del PR:** completar `.github/pull_request_template.md` (ticket, resumen, capturas ante cambios visuales y checklist).

## 8. Mantenimiento continuo de documentación y memoria

- **`CHANGELOG.md`:** entradas por fecha (`## AAAA-MM-DD`) con secciones `Added` / `Changed` / `Fixed` / `Removed`, citando el ticket `CVC-<N>`.
- **`README.md`:** estado actual del proyecto para humanos (qué es, stack, requisitos, instalación, cómo correrlo y estructura), sin duplicar `AGENTS.md`.
- **Documentos vivos (`docs/PROJECT_PLAN.md`, `docs/RUNBOOKS.md`, `docs/AGENT_REFERENCE.md`, `AGENTS.md`):** mantenerlos al día ante cada cambio de arquitectura, decisión de producto, convención UI/UX o aprendizaje operativo.
- **Confluence:** mantener actualizadas al cierre de hitos/PRs relevantes **`Business & Engineering - Knowledge Base`** (10 secciones base) y **`Plan Maestro · Fases, Bloques y Roadmap`**.
- **Verificación obligatoria:** después de cada commit o PR, verificar que `CHANGELOG.md`, `README.md` y los documentos afectados reflejen el estado del repositorio; si no, editarlos en la misma rama/PR.

## 9. Fase 2 · Decisiones de arquitectura (backend)

- **Stack:** monorepo. FE en la raíz; backend en `server/` con Node 22 + TypeScript estricto + **Fastify** + Zod (`fastify-type-provider-zod`), `@fastify/cors`, `helmet`, `rate-limit` y OpenAPI; contratos compartidos en `contracts/` (esquemas Zod = fuente de verdad de DTOs).
- **Datos y auth:** PostgreSQL y Supabase Auth (Email, Google, Microsoft/Outlook; Apple TBD), con RLS. Roles `collector` (por defecto) y `admin` (solo Facundo y Franco, por lista de correos de entorno). Sin token = Invitado: solo GET públicos; las mutaciones responden 401.
- **API:** prefijo `/api/v1`; paginación `{ items, page, pageSize, total }`; errores `{ error: { code, message, details? } }`.
- **Moneda:** todos los importes de la API van en **USD (referencia)**; las ventas conservan `priceOriginal` y `currency`. El FE convierte con `GET /api/v1/rates` (USD, EUR, ARS, BRL, JPY, CNY). Prioridad de mercado: España (EUR), EE. UU. (USD), Argentina (ARS).
- **Datos de mercado (adaptadores):** anuncios activos y subastas por API oficial (eBay Browse; no da ventas); ventas por **ingesta con IA** (OpenRouter o Groq, modelo configurable) que solo extrae datos estructurados con URL de origen; el servidor valida, calcula medianas y rangos, y publica solo lo **aprobado por admins** en la cola de revisión. Tope diario de costo por corrida.
- **Aviso de IA:** toda estimación o coincidencia por IA (foto, grade, precios) se muestra como orientativa y con su fuente.
- **Plan gratis:** Supabase Free pausa el proyecto a los 7 días sin actividad (tarea diaria de keep-alive), 500 MB de base, SMTP integrado de 2 emails por hora (usar SMTP propio); límites bajos en Groq Free.
- **Sin cobros:** planes y pagos quedan TBD; el modelo deja lugar para un campo `plan`.
- **Mercado:** es un agregador de resultados de varios mercados con enlaces; no hay compraventa interna.
- **SEO:** a evaluar en Fase 3 con prerender/SSG de páginas públicas (carta, rankings); las rutas de carta llevan `slug` legible desde ya.

## 10. F1.B4 · Migración a Nuxt y rebranding KINGS CARDSAPP

- **Por qué Nuxt:** el producto necesita visibilidad en buscadores y redes (SEO), URLs por idioma para los 6 idiomas, sesión más segura por cookie y rendimiento. Es una herramienta con una mitad pública (fichas, rankings, sets, Mercado) y otra privada (Colección, Radar, Comparador, Admin).
- **Renderizado híbrido:** páginas públicas con SSR (con caché por ruta cuando haya API); rutas privadas con `ssr: false` (modo SPA). El HTML público no depende de JavaScript.
- **Stack FE:** Nuxt 4 con `app/` como `srcDir`, Tailwind v3 (`@nuxtjs/tailwindcss`), Pinia (`@pinia/nuxt`), `@nuxtjs/i18n` (es por defecto sin prefijo; en, fr, pt, ja, zh con prefijo), `@nuxtjs/sitemap` y `@nuxtjs/robots`. Los imports siguen siendo explícitos con `@/`.
- **Fastify sigue siendo la API** (`server/`): la lógica de negocio, la ingesta con IA, las tareas programadas y el admin no se mueven al servidor de Nuxt; Nuxt solo renderiza y consume la API.
- **Contratos:** el paquete compartido vive en `contracts/` (no `shared/`, que Nuxt reserva para código compartido app/servidor).
- **Migración sin cambios visuales:** cada ticket mantiene el mismo aspecto (1440, 768 y 390, Light y Dark) y /Inicio sin scrollbar vertical en 1440×760. Primero Nuxt en modo SPA (mismo comportamiento), luego estado compatible con SSR, i18n, SSR por ruta y SEO, tests y despliegue.
- **Marca:** KINGS CARDSAPP (correo kingcards.org@gmail.com, con alias `+nombre` por plataforma). Logos: isologo, isotipo, logotipo e imagotipo, en versión Dark (original) y Light (misma paleta con la luminosidad invertida), con fondo transparente y exportables en SVG desde el Design System de Figma (`01 · Design System`: Logos, Logos Light, y Favicon/íconos/imagen social). En la app se muestran con `BrandLogo` (`CVC-76`); el encabezado usa el isotipo en un recuadro oscuro de 30×24 (token `--color-logo-tile`, igual en ambos temas) junto al texto KINGS CARDSAPP. El rebranding sigue el Design-First Gate: sus tickets no se asignan sin links de Figma.
- **Escritura de la marca:** en el wordmark, encabezados, botones, `<title>` y metadatos va en mayúsculas, `KINGS CARDSAPP` (igual que el logo); dentro de oraciones y texto corrido va `Kings CardsApp`. Nunca `Kings Cards App`, `KingsCardsApp` ni el nombre anterior (Card Value).
- **Nombres externos que todavía no cambian (`CVC-78`):** el proyecto de Jira (`Card Value Collection - Dashboard`, key `CVC`), el repositorio y la organización de GitHub (`card-value-org/Card-Value-Collection`), las páginas de Confluence y el archivo de Figma conservan el nombre anterior hasta que Facundo los renombre a mano (cambia URLs). Mientras tanto, en los docs se escriben tal cual son, para que los links sigan funcionando; el producto siempre se nombra KINGS CARDSAPP. La key `CVC` de tickets, ramas y commits se mantiene.
- **Orden:** migración a Nuxt (CVC-69 a CVC-74) y rebranding (CVC-75 a CVC-78) → luego Fase 2 (backend), cuando se mueven los tickets de backend a "Tareas por hacer".
