# Runbooks Operativos y Memoria Viva

Guía rápida de procedimientos ya probados y validados para que el **Orchestrator** y los **Subagentes** ejecuten tareas repetitivas sin re-explorar flujos desde cero.

---

## 1. Jira (`https://facundodlf.atlassian.net` · Proyecto `CVC`)

- **URLs directas:**
  - Tablero Kanban: `https://facundodlf.atlassian.net/jira/software/projects/CVC/boards/1`
  - Backlog: `https://facundodlf.atlassian.net/jira/software/projects/CVC/boards/1/backlog`
  - Ticket directo: `https://facundodlf.atlassian.net/browse/CVC-<N>`
- **Columnas del tablero:** `To Do` (`Tareas por hacer`) → `In Progress` (`En curso`) → `In Review` (`En revisión`) → `Done` (`Finalizada`).
- **Creación de tickets (reglas fijas):**
  - Usar siempre la plantilla ASDD del perfil (`ai-workflow/templates/ticket.fe.md` o `ticket.be.md`) en español.
  - Incluir siempre `### Memory & Docs Update` y `### Definition of Done` dentro de `## Notes & Obvs`.
  - Asignar Épica padre (`Parent`), Labels de área + fase + bloque (`FE`/`BE`/`DB`/`CONFIG`/`TEST`, `fase-1`/`fase-2`, `bloque-1-3`, etc.) y responsable (`Sin asignar` en Backlog; persona asignada al pasar a `To Do`).
  - Al mover un ticket en el tablero o crearlo desde Backlog, recargar la vista o verificar el contador de columna para confirmar persistencia.
- **Transiciones por API (MCP de Atlassian, `transitionJiraIssue`):** `11` → Tareas por hacer, `21` → En curso, `31` → En revisión, `41` → Listo (`Finalizada`).

---

## 2. GitHub PRs (`card-value-org/Card-Value-Collection`)

- **URL directa:** `https://github.com/card-value-org/Card-Value-Collection/pulls`
- **Checklist rápido de revisión (antes de aprobar):**
  1. Verificar en *Files changed*: `<script setup lang="ts">`, imports `@/` (sin `../`), sin colores hex hardcodeados en componentes, sin `as any` / `@ts-ignore`.
  2. Verificar documentación: `CHANGELOG.md` sin encabezados duplicados de fecha, `README.md` sin capturas temporales ni archivos basura.
  3. **Conflictos frecuentes al mergear en cadena:** suelen ocurrir en `CHANGELOG.md`, `app/i18n/*.ts`, `app/types/index.ts`, `app/pages/` y `README.md`. Si el conflicto es aditivo/simple (ej. juntar entradas de dos tickets en `CHANGELOG.md`), resolverlo limpio en el editor web; si es complejo en lógica Vue/TS, pedir `git pull origin main` al autor.
  4. **CI obligatorio:** esperar siempre a que `CI / PR & Branch Conventions`, `CI / Typecheck & Build` (incluye los unit tests) y `CI / E2E (Playwright)` estén en verde antes de aprobar y ejecutar **Squash and merge** (con borrado de rama).
  5. **Post-merge:** pasar el ticket correspondiente en Jira a **`Done` (`Finalizada`)** y actualizar `main` local si hace falta.

---

## 3. QA Visual y Funcional en Local (`http://localhost:5173`)

- **Viewports a validar:** Desktop (`1280x800`), Tablet (`768px`) y Mobile (`390x844`).
- **Temas y preferencias:** probar alternancia **Light** ↔ **Dark Gold**, monedas e idiomas.
- **Criterios de aprobación:**
  - `0` errores o excepciones en consola del navegador.
  - Cero scroll horizontal de página en Mobile `390px` ni recortes en header Desktop `1280px`.
  - Dropdowns con fondo opaco (`z-50`), `cursor-pointer` en todo elemento clickeable y `hover:underline` en links.

---

## 4. Guardián de Seguridad (`security-guardian`)

- **Responsabilidad:** auditar dependencias (`npm audit` / Dependabot), sanitización de inputs y XSS, manejo de secretos (`.env`, nunca en git), Auth/RBAC (`Guest` vs `Registrado`), CORS, headers, rate limiting, y **revisar/mantener activas las protecciones gratuitas de GitHub Security** (`Dependabot alerts + security updates`, `CodeQL`, `Secret scanning`, `Private vulnerability reporting`).
- **Flujo:** ejecuta auditoría bajo orden del Orchestrator, reporta hallazgos concretos con severidad y remediación, y nunca modifica reglas ni silencia alertas sin aprobación.

## 5. Confluence — Páginas Oficiales a Mantener

Mantener sincronizadas automáticamente ante cambios de arquitectura, seguridad, roadmap o cierre de hitos:
- **`Business & Engineering - Knowledge Base`:** `https://facundodlf.atlassian.net/wiki/spaces/CVC/pages/4128772/Business+Engineering+-+Knowledge+Base`
- **`Plan Maestro · Fases, Bloques y Roadmap`:** `https://facundodlf.atlassian.net/wiki/spaces/CVC/pages/393217/Plan+Maestro+Fases+Bloques+y+Roadmap`

## 6. Figma — Design-First Gate

- **Archivo:** `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM` (`01 · Design System` `0:1`, `02 · Desktop App` `1:2`, `03 · Mobile App` `1:3`, `04 · Tablet App` `79:21`).
- **Flujo obligatorio:** cambio pedido → actualizar Figma (3 resoluciones, Light + Dark) → aprobación de Facundo o Franco → ticket con links `node-id` en `## Links to Figma` → código → PR.
- **Formato de link a un nodo:** `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM?node-id=<A>-<B>` (el id `A:B` se escribe con guion). Prototipo: `https://www.figma.com/proto/LFddOklRxz3cTqxAf9odEM?node-id=<A>-<B>&scaling=scale-down-width`.
- **Nodos de referencia (aprobados 2026-12-08):**
  - Inicio: Desktop `91:3` (Light) / `91:99` (Dark) · Mobile `83:2` / `83:76` · Tablet `83:662` / `83:744`.
  - Mercado: Desktop `91:197` / `109:2` · Mobile `83:150` / `110:2` · Tablet `83:819` / `110:696`.
  - Detalle: Desktop `109:180` / `91:375` · Mobile `110:121` / `83:269` · Tablet `110:819` / `83:942`.
  - Auth (Login/Signup/Guest): Desktop `92:417` · Mobile `83:641` · Tablet `83:1299`.
  - Resto de pantallas y overlays: ver la página correspondiente en Figma (cada pantalla tiene sufijo ` · Light` / ` · Dark`).
- **Aprendizajes técnicos (`use_figma`):**
  - Cargar skills `figma-use` + `figma-generate-design` y pasar el `sessionId` de `create_session` en cada llamada.
  - Actualizar los frames existentes; nunca duplicar pantallas en frames paralelos.
  - Variante de tema faltante: clonar el frame y mapear colores Light ↔ Dark Gold (fills, strokes y textos; excluir ticker `Pulso 24h LIVE`, barra gradient y slabs de carta).
  - Prototipo: un `NAVIGATE` a su propio frame es rechazado (esperado); las tabs/toggles de cada tema apuntan a pantallas del mismo tema, y el ☾/☀ a la misma pantalla en el otro tema. Los overlays tienen versión Light y Dark.
  - `overlayPositionType` es de solo lectura en `FRAME`; `appendChild` antes de `layoutPositioning = 'ABSOLUTE'`.
  - Verificar siempre con `get_screenshot` y auditar destinos de reacciones (0 rotos, 0 saltos de tema).

## 7. Decisiones y Aprendizajes Acumulados

- **Stacking de PRs:** evitar apilar ramas salvo necesidad; cuando ocurra, mergear la PR base primero y esperar que GitHub re-apunte la dependiente a `main` antes de correr CI y mergear.
  - **Conflictos tras un Squash and merge:** como el squash crea un commit nuevo, la rama siguiente choca con `main` aunque tenga los mismos cambios. Primero hay que confirmar que `main` tiene el mismo contenido que la rama anterior (`git diff origin/main <rama-anterior>` vacío). Después, en la rama siguiente, correr `git merge -s ours origin/main` y `git push` sin `--force`. Así la PR muestra solo los cambios propios.
- **Tests (`CVC-46`):**
  - Los unit tests (`npm run test`) corren en jsdom. Para componentes que usan `<dialog>`, `matchMedia` o `scrollIntoView`, los polyfills ya están en `app/test/setup.ts`. Vitest no levanta Nuxt: funciona porque todo se importa explícitamente con `@/`. Lo que viene de `#app` (`useCookie`, `useHead`) apunta a un reemplazo mínimo en `app/test/nuxtApp.ts`, e `import.meta.client` vale `true`. Si se usa otra función de `#app`, hay que sumarla a ese archivo.
  - Los E2E (`npm run test:e2e`) hacen `nuxt build` y lo sirven con `node .output/server/index.mjs` en el puerto `4173`. Si ya hay un servidor levantado en ese puerto, Playwright lo reutiliza, así que hay que hacer `npm run build` antes para no probar un build viejo.
  - En los E2E, buscar los elementos por rol y texto visible (`getByRole`, `getByText`) en español, el idioma por defecto, no por clases CSS.
  - **Comprobar que un test nuevo detecta el problema (`CVC-73`):** romper a propósito lo que cuida (ej. quitar la espera de montaje de `AccountMenu`), correr solo ese test con `npx playwright test <spec> -g "<nombre>"`, ver que falle y restaurar el archivo. Un test que nunca falla no protege nada.
  - En el build de producción Vue no detalla los desajustes de hidratación, pero sí escribe en consola `Hydration completed but contains mismatches.`: alcanza con juntar los errores de consola para detectarlos.
- **Nuxt (`CVC-69`):**
  - `vue-router` y `vite` deben tener la misma versión que usa Nuxt (hoy `vue-router` 5 y `vite` 8). Si quedan dos copias, `useRoute()` importado de `vue-router` no encuentra el router de Nuxt. Verificar con `npm ls vue-router vite`.
  - Para comprobar que una migración no cambia lo visual: levantar `main` (en un `git worktree` aparte) y la rama en dos puertos, y comparar capturas con `toHaveScreenshot` (7 pantallas × 1440/768/390 × Light/Dark, `maxDiffPixels: 0`).
    - En el worktree no hace falta `npm install`: se puede enlazar `node_modules` con `mklink /J`. Al terminar, borrar ese enlace con `rmdir` (borra solo el enlace) antes de borrar la carpeta.
    - El worktree tiene que estar en el **mismo disco** que el repo (ej. `W:/Project/Card-Value-Collection/_wt-<rama>`): con `node_modules` enlazado desde otro disco, `nuxt build` falla con `path should be a path.relative()d string`.
    - Con SSR (`CVC-72`), antes de sacar la captura esperar la hidratación (`window.useNuxtApp().isHydrating === false`) y fijar la hora con `page.clock.setFixedTime` para que las cuentas regresivas no cambien.
    - El tema se fija con la cookie `cvc-theme` y también con `localStorage`, porque las ramas anteriores a `CVC-70` lo leen de ahí.
    - Si solo difieren unos píxeles en los bordes de la barra superior en Dark, la clase `dark` se aplicó después del primer dibujo y hubo un destello.
  - **E2E con páginas que cargan datos aparte (`CVC-71`):** desde que los diccionarios se cargan por idioma, la página tarda un instante más en dibujarse. Antes de usar `count()` o leer atributos, esperar a que el elemento sea visible (`await expect(locator.first()).toBeVisible()`). Para encontrar tests con esta carrera, correr `npx playwright test --repeat-each=3`.
  - **Revisar SSR y SEO sobre el build (`CVC-72`):** `npm run build` y `PORT=3100 node .output/server/index.mjs`. Con `curl` revisar que las públicas traigan el `<h1>` y `data-ssr="true"`, que las privadas tengan `data-ssr="false"` y `X-Robots-Tag: noindex`, y `/sitemap.xml` y `/robots.txt`. Para ver la 404 como HTML, mandar `-H "Accept: text/html"` (sin ese header Nuxt responde JSON). Después de volver a compilar, reiniciar el servidor: sigue sirviendo el build anterior.
  - **Buscar desajustes de hidratación (`CVC-72`):** con `npx nuxt dev` (que detalla cada aviso), abrir cada página con Playwright en 3 escenarios: sin datos, con datos guardados en localStorage (sesión, marcas, colección) y con cookies (tema oscuro, idioma, moneda, set y filtro de Checklists). Contar en consola los "Hydration … mismatch". Un desajuste se arregla pasando el valor a cookie (si es chico) o aplicándolo con `onClientHydrated`.
  - **E2E con SSR (`CVC-72`):** el HTML se ve antes de que la página responda a clicks. Importar `test`/`expect` de `./fixtures` (no de `@playwright/test`): `page.goto` y `page.reload` esperan la hidratación. Sin eso, el buscador de Inicio fallaba al azar.
- **Documentación como gate:** toda PR debe mantener sincronizados `CHANGELOG.md`, `README.md` y los docs en `docs/` cuando corresponda.
- **Claves i18n en 6 idiomas:** `es.ts` define el tipo `Messages` y los otros 5 diccionarios lo cumplen; agregar cada clave nueva en los 6 a la vez (script que inserta después de una clave conocida), o `npm run typecheck` falla.
- **Paneles reutilizables:** antes de crear un carrusel, marco de gráfico o desplegable nuevo, usar `BasePanelCarousel`, `BaseChartFrame` + `useChartScale` y `BaseDropdown`.
- **Separación de responsabilidades en agentes:** el subagente ejecuta la orden exacta y reporta hechos observables; el Orchestrator verifica y recién ahí confirma al usuario.
- **Presupuesto de contexto:** `AGENTS.md` se inyecta entero en cada turno; mantenerlo corto (≈2.600 tokens) y mandar el detalle a `docs/AGENT_REFERENCE.md`. Tampoco dejar activas skills/MCP que no se usen en la sesión (p. ej. skills de Figma de iOS, 3D, shaders, FigJam o Slides).

---

## 8. Build, Preview y Despliegue de Nuxt (`CVC-74`)

### Build y preview en local

```bash
npm run build      # nuxt build: genera .output/ (servidor Node en .output/server/index.mjs + archivos públicos)
npm run preview    # nuxt preview: levanta ese build en http://localhost:3000 (cambiar con PORT=3100 npm run preview)
```

- `npm run preview` lee el `.env` de la raíz. Sirve para revisar el build, no para producción: en un servidor real se corre `node .output/server/index.mjs` (puerto con `PORT`, host con `HOST`).
- Si `npm run preview` muestra algo viejo, volver a correr `npm run build` (sirve lo último que quedó en `.output/`).
- Aviso esperable en local: `url "http://localhost:5173" ... should not be localhost` (de `nuxt-site-config`). Desaparece cuando se cargan las variables de producción.
- Chequeo rápido: `/`, `/mercado` y `/en/mercado` responden `200`, `/cards/<id-inexistente>` responde `404`, `/sitemap.xml` y `/robots.txt` responden `200`.

### Variables de entorno (`.env.example`)

| Variable | Para qué | Ejemplo |
| :--- | :--- | :--- |
| `NUXT_SITE_URL` | URL pública para sitemap, robots y datos estructurados | `https://dominio.com` |
| `NUXT_PUBLIC_I18N_BASE_URL` | La misma URL, para `canonical` y `hreflang` | `https://dominio.com` |
| `NUXT_PUBLIC_API_BASE` | URL base de la API del backend (Fase 2); vacía mientras se usan mocks | `https://api.dominio.com` |

- Se cargan en el panel del hosting (nunca en el repo). Nuxt las lee **al arrancar el servidor**, no al hacer el build: cambiarlas no requiere recompilar.
- Una variable `NUXT_PUBLIC_*` solo tiene efecto si su clave existe en `runtimeConfig` de `nuxt.config.ts` (`apiBase` → `NUXT_PUBLIC_API_BASE`). Se lee con `useRuntimeConfig().public.apiBase`.
- Comprobado: con `NUXT_PUBLIC_API_BASE=https://api.example.test node .output/server/index.mjs` el HTML trae `apiBase:"https://api.example.test"`.

### Opciones de hosting (sin decidir todavía)

Nuxt usa **Nitro**, que adapta el build a cada proveedor con un *preset* (en Vercel, Netlify y Cloudflare lo detecta solo; a mano: `NITRO_PRESET=<preset> npm run build`). La app necesita **servidor** (SSR en las públicas), no alcanza con un hosting de archivos estáticos. La decisión va con el ticket de hosting de producción (Fase 3, Bloque 3.3).

| Opción | Ventajas | Límites del plan gratis (revisados el 2026-12-09) |
| :--- | :--- | :--- |
| **Cloudflare Workers** (preset `cloudflare_module`) | Muy rápido y cerca del usuario en todo el mundo; los archivos estáticos no consumen cuota; se puede usar con fines comerciales. | 100.000 pedidos por día, 10 ms de CPU por pedido y tamaño máximo del Worker de 3 MB comprimido (medir el build con este preset antes de elegirlo). No es Node completo: algunas librerías de Node pueden no funcionar. |
| **Vercel** (preset `vercel`) | Integración muy simple con GitHub: cada PR tiene su propia URL de preview. | El plan Hobby es **solo para uso personal no comercial**: si la app cobra o tiene publicidad, hace falta el plan Pro. Si se pasan los límites, la función queda frenada hasta que pasen 30 días. |
| **Netlify** (preset `netlify`) | Previews por rama gratis; se puede usar con fines comerciales. | 300 créditos por mes; cada deploy a producción cuesta 15 créditos y el tráfico y las funciones también consumen. Al quedarse sin créditos el sitio se pausa hasta el mes siguiente. Un solo miembro en el equipo. |
| **Servidor Node** (preset `node-server`, el actual; ej. Render o un VPS) | Es exactamente lo que ya probamos en local y en los E2E (`node .output/server/index.mjs`); sin límites de CPU por pedido; sirve también para el backend Fastify. | En Render el servicio gratis se duerme a los 15 minutos sin visitas y tarda cerca de 1 minuto en despertar; 750 horas por mes; los archivos locales se pierden al reiniciar. Un VPS no tiene plan gratis estable y hay que mantenerlo (actualizaciones, seguridad). |

- Los precios y límites cambian seguido: confirmarlos en la web oficial antes de decidir.
- En cualquier opción: configurar las 3 variables de entorno, usar Node `22.22.3` (`.nvmrc`) y revisar después del deploy el chequeo rápido de arriba y `X-Robots-Tag: noindex` en las rutas privadas.
